import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import type { TestContext } from 'node:test'
import { format } from 'node:util'
import postgres from 'postgres'
import { openApp, respond } from '../../src/app.ts'
import { isRecord, readJson, toConfig } from '../../src/config.ts'
import { addDays, momentOf } from '../../src/domain/dates.ts'
import { serve } from '../../src/web.ts'
import fixture from './fixture.json' with { type: 'json' }
import setup from './setup.json' with { type: 'json' }

export { fixture, setup }

export type Page = { status: number; location: string; body: string }

export type Client = {
  get: (route: string) => Promise<Page>
  post: (route: string, fields?: Record<string, string>) => Promise<Page>
  forget: () => void
  later: () => void
}

type Fields = Record<string, string | number>

const stored = readJson(setup.config)

export const config = toConfig({ ...(isRecord(stored) ? stored : {}), ...setup.overrides })

export const today = momentOf(new Date(setup.now), config.timeZone, config.defaultLanguage).date

export const [supervisor] = fixture.supervisors

const base = encodeURI(config.basePath)
const csrfField = /name="csrf" value="([^"]*)"/
const markup = /<[^>]*>/g
const spaces = /\s+/g
const tableRow = /<tr>(.*?)<\/tr>/gs
const anchor = /<a [^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g
const choice = /name="language" value="(\w+)"/g
const spoken = /<html lang="(\w+)"/
const numbers = /\d+/g
const escapedAmpersand = '&amp;'
const ampersand = '&'
const upcomingChip = /<div class="chip (?:coming|ongoing)[^>]*>(.*?)<\/div>/gs
const recurringChip = /<div class="chip [^"]*recurring"/g

const { namespace } = setup
const keeper = postgres(config.database, { max: 1, unref_sockets: true, onnotice: false })

export async function start(test: TestContext): Promise<Client> {
  let now = setup.now
  const name = format(namespace.name, randomBytes(namespace.bytes).toString('hex'))
  await keeper.unsafe(format(namespace.create, name))
  const database = format(namespace.enter, config.database, name)
  const app = await openApp({ ...config, database }, () => new Date(now))
  const server = serve(config, (request) => respond(app, request)).listen(config.port, config.host)
  await once(server, 'listening')
  test.after(async () => {
    server.close()
    await app.store.close()
    await keeper.unsafe(format(namespace.drop, name))
  })
  const origin = ['http://', config.host, ':', (server.address() as AddressInfo).port].join('')
  const cookies = new Map<string, string>()
  let csrf = ''
  async function send(route: string, init: RequestInit): Promise<Page> {
    const cookie = [...cookies].map((pair) => pair.join('=')).join(';')
    const response = await fetch(origin + base + route, { ...init, redirect: 'manual', headers: { cookie } })
    for (const line of response.headers.getSetCookie()) {
      const [name, value] = line.split(';')[0].split('=')
      cookies.set(name, value)
    }
    const body = await response.text()
    csrf = csrfField.exec(body)?.[1] ?? csrf
    return { status: response.status, location: (response.headers.get('location') ?? '').slice(base.length), body }
  }
  return {
    get: (route) => send(route, {}),
    post: (route, fields = {}) => send(route, { method: 'POST', body: new URLSearchParams({ ...fields, csrf }) }),
    forget: () => cookies.clear(),
    later: () => {
      now = setup.later
    },
  }
}

export async function signIn(client: Client, who: { username: string; password: string }): Promise<Page> {
  await client.post('/signin', { username: who.username, password: who.password })
  return client.get('/')
}

export async function supervising(test: TestContext): Promise<Client> {
  const client = await start(test)
  await signIn(client, supervisor)
  return client
}

export function text(html: string): string {
  return html.replace(markup, ' ').replace(spaces, ' ').trim()
}

export function rows(body: string, table: string): string[] {
  const [, section = ''] = new RegExp('<table\\sid="' + table + '">.*?<tbody>(.*?)</tbody>', 's').exec(body) ?? []
  return [...section.matchAll(tableRow)].map(([, row]) => text(row))
}

export function cells(body: string, kind: string): string[] {
  const cell = new RegExp('<(\\w+)\\sclass="' + kind + '">(.*?)</\\1>', 'gs')
  return [...body.matchAll(cell)].map(([, , inner]) => text(inner))
}

export function upcoming(body: string): string[] {
  return [...body.matchAll(upcomingChip)].map(([, inner]) => text(inner))
}

export function recurringOn(body: string): number {
  return [...body.matchAll(recurringChip)].length
}

export function links(body: string): { route: string; label: string }[] {
  return [...body.matchAll(anchor)].map(([, href, label]) => {
    return { route: href.slice(base.length).replaceAll(escapedAmpersand, ampersand), label }
  })
}

export function linkTo(body: string, label: string): string {
  return links(body).find((link) => link.label === label)?.route ?? ''
}

export async function follow(client: Client, ...labels: string[]): Promise<{ route: string; page: Page }> {
  let route = '/customers'
  let page = await client.get(route)
  for (const label of labels) {
    route = linkTo(page.body, label)
    page = await client.get(route)
  }
  return { route, page }
}

export function optionOf(body: string, label: string): string {
  return new RegExp('<option\\svalue="(\\d+)">' + label + '</option>').exec(body)?.[1] ?? ''
}

export function seatOf(body: string, holder: string): string {
  return new RegExp('name="replaces"\\svalue="(\\d+)">\\s<span\\sclass="holder">' + holder).exec(body)?.[1] ?? ''
}

export function actions(body: string, ending: string): string[] {
  const form = new RegExp('action="([^"]*' + ending + ')"', 'g')
  return [...body.matchAll(form)].map(([, action]) => action.slice(base.length))
}

export function choices(body: string): string[] {
  return [...body.matchAll(choice)].map(([, code]) => code)
}

export function languageOf(body: string): string {
  return spoken.exec(body)?.[1] ?? ''
}

export async function crawl(client: Client, from: string): Promise<Page[]> {
  const seen = new Map<string, Page>()
  const queue = [from]
  for (let route = queue.shift(); route !== undefined; route = queue.shift()) {
    const kind = route.replace(numbers, '')
    if (seen.has(kind)) continue
    const page = await client.get(route)
    seen.set(kind, page)
    queue.push(page.location, ...links(page.body).map((link) => link.route))
  }
  return [...seen.values()].filter((page) => page.location === '')
}

export function dated(input: Fields & { in_days: number }): Record<string, string> {
  const { in_days, ...rest } = input
  const fields = Object.entries({ date: addDays(today, in_days), ...rest })
  return Object.fromEntries(fields.map(([name, value]) => [name, String(value)]))
}

export function idOf(route: string): string {
  return route.split('/').at(-1) ?? ''
}

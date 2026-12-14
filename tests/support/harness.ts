import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import type { TestContext } from 'node:test'
import { format } from 'node:util'
import postgres from 'postgres'
import { closeApp, openApp, respond } from '../../src/app.ts'
import { isRecord, readJson, toConfig } from '../../src/config.ts'
import { addDays, addWeeks, momentOf, pathOf } from '../../src/domain/dates.ts'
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
  address: (route: string) => string
  cookies: () => [string, string][]
  ask: (statement: string) => Promise<string[]>
  restart: () => Promise<void>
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
const postForm = /<form method="post" action="([^"]*)">(.*?)<\/form>/gs
const hiddenField = /<input type="hidden" name="(\w+)" value="([^"]*)"/g
const changingShift = 'shifts/\\d+/edit'
const weekly = 'weekly'
const changing = /edit$/
const assigning = 'assign'

const { namespace } = setup
const limits = { statement_timeout: config.statementMilliseconds, lock_timeout: config.lockMilliseconds }
const keeper = postgres(config.database, { max: 1, unref_sockets: true, onnotice: false, connection: limits })

export async function start(test: TestContext): Promise<Client> {
  let now = setup.now
  const name = format(namespace.name, randomBytes(namespace.bytes).toString('hex'))
  await keeper`CREATE SCHEMA ${keeper.identifier(name)}`
  const database = format(namespace.enter, config.database, name)
  const app = await openApp({ ...config, database }, () => new Date(now))
  const server = serve(config, (request) => respond(app, request)).listen(config.port, config.host)
  await once(server, 'listening')
  test.after(async () => {
    const closing = closeApp(app, server)
    server.closeAllConnections()
    await closing
    await keeper`DROP SCHEMA ${keeper.identifier(name)} CASCADE`
  })
  const listening = server.address()
  const port = typeof listening === 'object' && listening ? listening.port : config.port
  const origin = ['http://', config.host, ':', port].join('')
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
    address: (route) => origin + base + route,
    cookies: () => [...cookies],
    ask: async (statement) => (await app.store.link.unsafe(statement).values()).flat().map(String),
    restart: async () => {
      const again = await openApp({ ...config, database }, () => new Date(now))
      await again.store.close()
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
  const [, section = ''] = new RegExp('<table\\sid="' + table + '"[^>]*>.*?<tbody>(.*?)</tbody>', 's').exec(body) ?? []
  return [...section.matchAll(tableRow)].map(([, row]) => text(row))
}

export function cells(body: string, kind: string): string[] {
  const cell = new RegExp('<(\\w+)\\sclass="' + kind + '">(.*?)</\\1>', 'gs')
  return [...body.matchAll(cell)].map(([, , inner]) => text(inner))
}

export function parts(body: string, tag: string, attribute: string): string[] {
  const element = new RegExp('<' + tag + '\\b[^>]*' + attribute + '[^>]*>(.*?)</' + tag + '>', 'gs')
  return [...body.matchAll(element)].map(([, inner]) => inner)
}

export function forms(body: string): { route: string; fields: Record<string, string> }[] {
  return [...body.matchAll(postForm)].map(([, action, inner]) => {
    const fields = [...inner.matchAll(hiddenField)].map(([, name, value]) => [name, value])
    return { route: action.slice(base.length), fields: Object.fromEntries(fields) }
  })
}

export function press(client: Client, body: string, wanted: Record<string, string>): Promise<Page> {
  const held = (fields: Record<string, string>): boolean => {
    return Object.entries(wanted).every(([name, value]) => fields[name] === value)
  }
  const found = forms(body).find(({ fields }) => held(fields))
  return client.post(found?.route ?? '', found?.fields)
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

export async function recurring(client: Client, extra: Record<string, string> = {}): Promise<void> {
  const { in_days, ...slot } = setup.inputs.shift
  const { page } = await follow(client, fixture.customers[0].name)
  await client.post(actions(page.body, changingShift)[0], { ...slot, date: today, repeat: weekly, ...extra })
}

export async function everyPage(test: TestContext): Promise<Page[]> {
  const client = await start(test)
  const pages = await crawl(client, '/signin')
  for (const who of [fixture.cleaners[0], supervisor]) {
    await signIn(client, who)
    pages.push(...(await crawl(client, '/')))
    await client.post('/signout')
  }
  return pages
}

export function named(list: string[], people: { name: string }[]): string[] {
  return list.map((row) => people.find((person) => row.startsWith(person.name))?.name ?? '')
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

async function crawl(client: Client, from: string): Promise<Page[]> {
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

export function span(times: { start_time: string; end_time: string }): string {
  return [times.start_time, times.end_time].join(setup.shown.dash)
}

export function marked(body: string, tag: string, name: string): string[] {
  return parts(body, tag, 'class="[^"]*\\b' + name + '\\b[^"]*"')
}

export async function signedIn(test: TestContext, who: { username: string; password: string }): Promise<Client> {
  const client = await start(test)
  await signIn(client, who)
  return client
}

export async function befriend(client: Client, customer: string, cleaner: string): Promise<string> {
  const { route, page } = await follow(client, customer)
  await client.post(route + '/regulars', { cleaner: optionOf(page.body, cleaner) })
  return route
}

export async function weekAfter(client: Client, customer: string, weeks: number): Promise<string> {
  const { route } = await follow(client, customer)
  return (await client.get([route, 'week', pathOf(addWeeks(today, weeks))].join('/'))).body
}

export function seatRoute(body: string): string {
  return actions(body, changingShift)[0].replace(changing, assigning)
}

import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import type { Server } from 'node:http'
import { extname } from 'node:path'
import type { Config } from './config.ts'
import { readJson } from './config.ts'
import { clockOf, momentOf, showDate, weekdayOf } from './domain/dates.ts'
import type { Clock, Moment } from './domain/dates.ts'
import { digest } from './domain/password.ts'
import { extendRecurrences } from './domain/roster.ts'
import { plant, toSeed } from './domain/seed.ts'
import { notice } from './handlers/outcomes.ts'
import { match, unasked } from './routes.ts'
import type { Access, Asked } from './routes.ts'
import { get, openStore, run } from './store.ts'
import type { Store } from './store.ts'
import { loadLocales, loadViews, renderPage, translate } from './template.ts'
import type { Locales, Model, Views } from './template.ts'
import { reply, status } from './web.ts'
import type { Reply, Request } from './web.ts'

type Account = {
  id: number
  username: string
  language: string
  cleaner_id: number | null
  viewer: boolean
  supervisor: boolean
  guest: boolean
  csrf: string
  token_hash: string
  expires_at: Date
}

export type App = {
  config: Config
  store: Store
  views: Views
  locales: Locales
  assets: Map<string, Outcome>
  version: string
  now: () => Date
}

export type Context = {
  app: App
  account: Account | undefined
  language: string
  theme: string
  route: string
  today: Moment
  clock: Clock
  form: URLSearchParams
  query: URLSearchParams
  params: Asked
}

export type Outcome =
  | { page: string; model: Model; status?: number }
  | { go: string; cookies?: string[] }
  | { content: Buffer; type: string }

type Answer = Outcome | undefined

export type Handler = (context: Context) => Answer | Promise<Answer>

type Place = { route: string; moved: boolean }

type Asset = { content: Buffer; type: string }

function loadAssets(config: Config): Map<string, Asset> {
  const files = Object.entries(config.assets)
  const loaded = ([route, file]: [string, string]): [string, Asset] => {
    return [route, { content: readFileSync(file), type: config.assetTypes[extname(file)] ?? config.pageType }]
  }
  return new Map(files.map(loaded))
}

function versionOf(assets: Map<string, Asset>): string {
  const hash = createHash('sha256')
  assets.forEach(({ content }) => hash.update(content))
  return hash.digest('hex')
}

export async function openApp(config: Config, now: () => Date = () => new Date()): Promise<App> {
  const store = await openStore(config)
  const { date } = momentOf(now(), config.timeZone, config.defaultLanguage)
  if (config.seed) await plant(config, store, toSeed(readJson(config.seed)), date)
  await run(store, 'account.guest', { username: config.guestUsername, language: config.defaultLanguage })
  const assets = loadAssets(config)
  return {
    config,
    store,
    views: loadViews(config.views),
    locales: loadLocales(config.locales, Object.keys(config.languages)),
    assets,
    version: versionOf(assets),
    now,
  }
}

export async function closeApp(app: App, server: Server): Promise<void> {
  server.close()
  await once(server, 'close')
  await app.store.close()
}

function decoded(segment: string): string {
  try {
    return decodeURIComponent(segment).normalize()
  } catch {
    return ''
  }
}

function locate(config: Config, path: string): Place | undefined {
  const [, first = '', ...rest] = path.split('/')
  const name = '/' + decoded(first)
  if (name !== config.basePath && !config.aliasPaths.includes(name)) return undefined
  return { route: '/' + rest.join('/'), moved: '/' + first !== encodeURI(config.basePath) }
}

function chosen(offered: Record<string, string>, fallback: string, wanted = fallback): string {
  return Object.hasOwn(offered, wanted) ? wanted : fallback
}

async function contextOf(app: App, request: Request, route: string): Promise<Context> {
  const { config, store } = app
  const { cookies } = request
  const token = cookies[config.sessionCookie] ?? ''
  const [, ...asked] = request.url.split('?')
  const now = app.now()
  const account = await get<Account>(store, 'session.account', { token_hash: digest(token), now })
  const own = account?.guest ? undefined : account?.language
  return {
    app,
    account,
    language: chosen(config.languages, config.defaultLanguage, own ?? cookies[config.languageCookie]),
    theme: chosen(config.themes, config.defaultTheme, cookies[config.themeCookie]),
    route,
    today: momentOf(now, config.timeZone, config.defaultLanguage),
    clock: clockOf(now, config.timeZone, config.defaultLanguage),
    form: request.form,
    query: new URLSearchParams(asked.join('?')),
    params: unasked,
  }
}

function refusal(context: Context, access: Access, method: string): Outcome | undefined {
  const { account, form } = context
  if (access === 'public') return undefined
  if (!account) return { go: '/signin' }
  const allowed = { any: true, viewer: account.viewer, supervisor: account.supervisor }
  if (!allowed[access]) return notice('forbidden', account.guest ? 'guest' : undefined)
  return method === 'POST' && form.get('csrf') !== account.csrf ? notice('forbidden') : undefined
}

function asset(app: App, method: string, route: string): Outcome | undefined {
  return method === 'GET' ? app.assets.get(route) : undefined
}

async function decide(context: Context, method: string): Promise<Outcome> {
  const found = match(method, context.route)
  if (!found) return notice('missing')
  const refused = refusal(context, found.access, method)
  if (refused) return refused
  await extendRecurrences(context.app, context.today.date)
  return (await found.handler({ ...context, params: found.params })) ?? notice('missing')
}

function warnsAt({ app, account }: Context): number | undefined {
  return account && account.expires_at.getTime() - app.config.sessionWarningSeconds * 1000
}

function frame(context: Context): Model {
  const { app, account, language, theme, route, today, clock } = context
  const languages = Object.entries(app.config.languages)
  const themes = Object.entries(app.config.themes)
  const { timeZone: zone, dateFormat: format } = app.config
  return {
    base: encodeURI(app.config.basePath),
    back: route,
    version: app.version,
    account,
    clock: { ...clock, date: today.date, zone, format, warns: warnsAt(context) },
    language,
    languages: languages.map(([code, name]) => ({ code, name, current: code === language })),
    theme,
    themes: themes.map(([code, icon]) => ({ code, icon, current: code === theme })),
  }
}

function present(context: Context, outcome: Outcome): Reply {
  const { app, language } = context
  const { config } = app
  if ('go' in outcome) {
    const cookies = (outcome.cookies ?? []).map((cookie): [string, string] => ['Set-Cookie', cookie])
    return reply(config, status.seeOther, [['Location', encodeURI(config.basePath) + outcome.go], ...cookies])
  }
  if ('content' in outcome) {
    const headers = Object.entries(config.assetHeaders)
    return reply(config, status.ok, [['Content-Type', outcome.type], ...headers], outcome.content)
  }
  const said = (key: string): string => translate(app.locales, language, key)
  const speech = {
    translate: said,
    date: (value: string) => showDate(value, config.dateFormat),
    day: (value: string) => showDate(value, config.dayFormat, said(['weekday', weekdayOf(value)].join('.'))),
  }
  const { page } = outcome
  const linked = (paths: string[] = []) => paths.map((path) => ({ path }))
  const extras = { sheets: linked(config.sheets[page]), scripts: linked(config.scripts[page]) }
  const where = { here: { [page]: true }, place: { [config.places[page] ?? page]: true }, ...extras }
  const body = renderPage(app.views, page, { ...frame(context), ...where, ...outcome.model }, speech)
  return reply(config, outcome.status ?? status.ok, [['Content-Type', config.pageType]], body)
}

export async function respond(app: App, request: Request): Promise<Reply> {
  const [path = ''] = request.url.split('?')
  const place = locate(app.config, path)
  if (!place) return reply(app.config, status.missing)
  const target = encodeURI(app.config.basePath) + place.route + request.url.slice(path.length)
  if (place.moved) return reply(app.config, status.moved, [['Location', target]])
  const context = await contextOf(app, request, place.route)
  return present(context, asset(app, request.method, place.route) ?? (await decide(context, request.method)))
}

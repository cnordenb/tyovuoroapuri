import { extname } from 'node:path'
import type { Config } from './config.ts'
import { readJson, readText } from './config.ts'
import { momentOf, showDate } from './domain/dates.ts'
import type { Moment } from './domain/dates.ts'
import { digest } from './domain/password.ts'
import { extendRecurrences } from './domain/roster.ts'
import { plant } from './domain/seed.ts'
import type { Seed } from './domain/seed.ts'
import { notice, seconds } from './handlers/outcomes.ts'
import { match } from './routes.ts'
import type { Access } from './routes.ts'
import { get, openStore } from './store.ts'
import type { Store } from './store.ts'
import { loadLocales, loadViews, renderPage, translate } from './template.ts'
import type { Locales, Model, Views } from './template.ts'
import { reply, status } from './web.ts'
import type { Reply, Request } from './web.ts'

export type Account = {
  id: number
  username: string
  language: string
  cleaner_id: number | null
  supervisor: number
  csrf: string
  token_hash: string
}

export type App = {
  config: Config
  store: Store
  views: Views
  locales: Locales
  assets: Map<string, Outcome>
  now: () => Date
}

export type Context = {
  app: App
  account: Account | undefined
  language: string
  route: string
  today: Moment
  form: URLSearchParams
  params: Record<string, number>
}

export type Outcome =
  | { page: string; model: Model; status?: number }
  | { go: string; cookies?: string[] }
  | { content: string; type: string }

export type Handler = (context: Context) => Outcome | undefined

type Place = { route: string; moved: boolean }

function loadAssets(config: Config): Map<string, Outcome> {
  const files = Object.entries(config.assets)
  const loaded = ([route, file]: [string, string]): [string, Outcome] => {
    return [route, { content: readText(file), type: config.assetTypes[extname(file)] }]
  }
  return new Map(files.map(loaded))
}

export function openApp(config: Config, now: () => Date = () => new Date()): App {
  const store = openStore(config.database, config.schema, config.queries)
  const { date } = momentOf(now(), config.timeZone, config.defaultLanguage)
  if (config.seed) plant(config, store, readJson(config.seed) as Seed, date)
  return {
    config,
    store,
    views: loadViews(config.views),
    locales: loadLocales(config.locales, Object.keys(config.languages)),
    assets: loadAssets(config),
    now,
  }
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

function languageOf(config: Config, wanted = config.defaultLanguage): string {
  return Object.hasOwn(config.languages, wanted) ? wanted : config.defaultLanguage
}

function contextOf(app: App, request: Request, route: string): Context {
  const { config, store } = app
  const token = request.cookies[config.sessionCookie] ?? ''
  const account = get<Account>(store, 'session.account', { token_hash: digest(token), now: seconds(app) })
  return {
    app,
    account,
    language: languageOf(config, account?.language ?? request.cookies[config.languageCookie]),
    route,
    today: momentOf(app.now(), config.timeZone, config.defaultLanguage),
    form: request.form,
    params: {},
  }
}

function refusal(context: Context, access: Access, method: string): Outcome | undefined {
  const { account, form } = context
  if (access === 'public') return undefined
  if (!account) return { go: '/signin' }
  if (access === 'supervisor' && !account.supervisor) return notice('forbidden')
  return method === 'POST' && form.get('csrf') !== account.csrf ? notice('forbidden') : undefined
}

function asset(app: App, method: string, route: string): Outcome | undefined {
  return method === 'GET' ? app.assets.get(route) : undefined
}

function decide(context: Context, method: string): Outcome {
  const found = match(method, context.route)
  if (!found) return notice('missing')
  const refused = refusal(context, found.access, method)
  if (refused) return refused
  extendRecurrences(context.app.store, context.today.date, context.app.config.horizonWeeks)
  return found.handler({ ...context, params: found.params }) ?? notice('missing')
}

function frame(context: Context): Model {
  const { app, account, language, route } = context
  const languages = Object.entries(app.config.languages)
  return {
    base: encodeURI(app.config.basePath),
    back: route,
    account,
    language,
    languages: languages.map(([code, name]) => ({ code, name, current: code === language })),
  }
}

function present(context: Context, outcome: Outcome): Reply {
  const { app, language } = context
  const { config } = app
  if ('go' in outcome) {
    const cookies = (outcome.cookies ?? []).map((cookie): [string, string] => ['Set-Cookie', cookie])
    return reply(config, status.seeOther, [['Location', encodeURI(config.basePath) + outcome.go], ...cookies])
  }
  if ('content' in outcome) return reply(config, status.ok, [['Content-Type', outcome.type]], outcome.content)
  const speech = {
    translate: (key: string) => translate(app.locales, language, key),
    date: (value: string) => showDate(value, language, config.dateFormat),
  }
  const body = renderPage(app.views, outcome.page, { ...frame(context), ...outcome.model }, speech)
  return reply(config, outcome.status ?? status.ok, [['Content-Type', config.pageType]], body)
}

export function respond(app: App, request: Request): Reply {
  const [path] = request.url.split('?')
  const place = locate(app.config, path)
  if (!place) return reply(app.config, status.missing)
  const target = encodeURI(app.config.basePath) + place.route + request.url.slice(path.length)
  if (place.moved) return reply(app.config, status.moved, [['Location', target]])
  const context = contextOf(app, request, place.route)
  return present(context, asset(app, request.method, place.route) ?? decide(context, request.method))
}

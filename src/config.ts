import { readFileSync } from 'node:fs'

const shape = {
  host: 'text',
  port: 'number',
  basePath: 'text',
  aliasPaths: 'list',
  database: 'text',
  databaseVariable: 'text',
  schema: 'text',
  queries: 'text',
  views: 'text',
  locales: 'text',
  assets: 'map',
  seed: 'text',
  languages: 'map',
  defaultLanguage: 'text',
  themes: 'map',
  defaultTheme: 'text',
  timeZone: 'text',
  dateFormat: 'text',
  dayFormat: 'text',
  horizonWeeks: 'number',
  scheduleDayFits: 'number',
  scheduleFirstHour: 'number',
  scheduleLastHour: 'number',
  cityPattern: 'text',
  places: 'map',
  sheets: 'lists',
  scripts: 'lists',
  searches: 'lists',
  sorts: 'lists',
  sortOrders: 'list',
  sessionCookie: 'text',
  sessionSeconds: 'number',
  languageCookie: 'text',
  themeCookie: 'text',
  preferenceSeconds: 'number',
  cookieFormat: 'text',
  tokenBytes: 'number',
  passwordSaltBytes: 'number',
  passwordKeyBytes: 'number',
  passwordCost: 'number',
  signInMaxFailures: 'number',
  signInWindowSeconds: 'number',
  maxBodyBytes: 'number',
  maxFieldLength: 'number',
  maxNotesLength: 'number',
  maxCleanersNeeded: 'number',
  generatedLength: 'number',
  generatedSets: 'list',
  pageType: 'text',
  assetTypes: 'map',
  assetHeaders: 'map',
  headers: 'map',
} as const

type Kinds = {
  text: string
  number: number
  list: string[]
  map: Record<string, string>
  lists: Record<string, string[]>
}

export type Config = { -readonly [Key in keyof typeof shape]: Kinds[(typeof shape)[Key]] }

const isText = (value: unknown): boolean => typeof value === 'string'

const isList = (value: unknown): boolean => Array.isArray(value) && value.every(isText)

const checks: Record<keyof Kinds, (value: unknown) => boolean> = {
  text: isText,
  number: (value) => typeof value === 'number',
  list: isList,
  map: (value) => isRecord(value) && Object.values(value).every(isText),
  lists: (value) => isRecord(value) && Object.values(value).every(isList),
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function readText(path: string): string {
  return readFileSync(path, 'utf8')
}

export function readJson(path: string): unknown {
  return JSON.parse(readText(path))
}

export function toConfig(raw: unknown): Config {
  const source = isRecord(raw) ? raw : {}
  const wrong = Object.entries(shape).filter(([key, kind]) => !checks[kind](source[key]))
  if (wrong.length > 0) throw new Error(wrong.map(([key]) => key).join())
  return source as Config
}

import type { App, Context, Handler, Outcome } from '../app.ts'
import { pathOf } from '../domain/dates.ts'
import type { Config } from '../config.ts'
import { citiesOf, found, paged, sorted, within } from '../domain/listing.ts'
import type { Page, Row } from '../domain/listing.ts'
import { parseNotes } from '../domain/parse.ts'
import { get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { status } from '../web.ts'

type Asked = { search: string; city: string; sort: string; order: string; size: number; page: number }

export function after(app: App, seconds: number): Date {
  return new Date(app.now().getTime() + seconds * 1000)
}

export function notice(code: 'missing' | 'forbidden', said: string = code): Outcome {
  return { page: 'notice', model: { code: said }, status: status[code] }
}

export function formPage(page: string, values: Model, error?: string, extra: Model = {}): Outcome {
  return { page, model: { values, error, ...extra }, status: failing(error) }
}

export function editing(find: string, page: string): Handler {
  return async ({ app, params }) => {
    const found = await get<Model>(app.store, find, params)
    return found && formPage(page, found, undefined, params)
  }
}

export function failing(error?: string): number {
  return error === undefined ? status.ok : status.invalid
}

export function removing<Row>(find: string, remove: string, after: (row: Row) => Outcome): Handler {
  return async ({ app, params }) => {
    const found = await get<Row>(app.store, find, params)
    if (!found) return undefined
    await run(app.store, remove, params)
    return after(found)
  }
}

export function noting(find: string, save: string, after: (id: number) => Outcome): Handler {
  return async ({ app, params, form }) => {
    const notes = parseNotes(app.config, form)
    if (notes === undefined || !(await get(app.store, find, params))) return undefined
    await run(app.store, save, { id: params.id, notes })
    return after(params.id)
  }
}

export function notesOf(app: App, home: string, person: Model): Model {
  return { route: home + '/notes', text: person.notes, limit: app.config.maxNotesLength }
}

function sizeOf(config: Config, given: string | null): number {
  const size = Number(given)
  return config.pageSizes.includes(size) ? size : config.pageSize
}

function pageOf(given: string | null): number {
  const page = Number(given)
  return Number.isInteger(page) && page > 0 ? page : 1
}

function asked({ app, query }: Context, page: string, cities: string[]): Asked {
  const [rising = '', falling = ''] = app.config.sortOrders
  const sort = query.get('sort') ?? ''
  const city = query.get('city') ?? ''
  return {
    search: (query.get('search') ?? '').trim().slice(0, app.config.maxFieldLength),
    city: cities.includes(city) ? city : '',
    sort: (app.config.sorts[page] ?? []).includes(sort) ? sort : '',
    order: query.get('order') === falling ? falling : rising,
    size: sizeOf(app.config, query.get('size')),
    page: pageOf(query.get('page')),
  }
}

function listRoute(route: string, { search, city, sort, order, size }: Asked, page: number): string {
  const query = new URLSearchParams({ search, city, sort, order, size: String(size), page: String(page) })
  return [route, query].join('?')
}

function pagerOf({ route }: Context, wanted: Asked, shown: Page<Row>): Model | undefined {
  if (shown.pages < 2) return undefined
  const link = (page: number): string | undefined => {
    return page >= 1 && page <= shown.pages ? listRoute(route, wanted, page) : undefined
  }
  return { page: shown.page, pages: shown.pages, previous: link(shown.page - 1), next: link(shown.page + 1) }
}

function columnsOf({ app, route }: Context, page: string, wanted: Asked): Model[] {
  const [rising = '', falling = ''] = app.config.sortOrders
  return (app.config.sorts[page] ?? []).map((key) => {
    const current = key === wanted.sort ? wanted.order : ''
    const next = current === rising ? falling : rising
    return { key, order: current, route: listRoute(route, { ...wanted, sort: key, order: next }, 1) }
  })
}

export function listPage(context: Context, page: string, all: Row[]): Outcome {
  const { config } = context.app
  const cities = citiesOf(all, context.language)
  const wanted = asked(context, page, cities)
  const [, falling] = config.sortOrders
  const kept = found(within(all, wanted.city), config.searches[page] ?? [], wanted.search, context.language)
  const rows = wanted.sort ? sorted(kept, wanted.sort, wanted.order === falling, context.language) : kept
  const places = cities.map((name) => ({ name, chosen: name === wanted.city }))
  const sizes = config.pageSizes.map((size) => ({ size, chosen: size === wanted.size }))
  const columns = columnsOf(context, page, wanted)
  const shown = paged(rows, wanted.size, wanted.page)
  const finder = { ...wanted, limit: config.maxFieldLength, columns, cities: places, sizes }
  return { page, model: { rows: shown.rows, count: rows.length, pager: pagerOf(context, wanted, shown), finder } }
}

export function customerRoute(id: number): string {
  return '/customers/' + id
}

export function toCustomer(id: number, date?: string): Outcome {
  const home = customerRoute(id)
  return { go: date === undefined ? home : [home, 'week', pathOf(date)].join('/') }
}

export function cleanerRoute(id: number): string {
  return '/cleaners/' + id
}

export function toCleaner(id: number): Outcome {
  return { go: cleanerRoute(id) }
}

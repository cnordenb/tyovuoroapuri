import type { Context, Handler, Outcome } from '../app.ts'
import type { Range } from '../domain/dates.ts'
import type { Slot } from '../domain/grid.ts'
import { cityOf } from '../domain/listing.ts'
import type { Row } from '../domain/listing.ts'
import { entered, isFault, parseCustomer, parseNewCustomer, whole } from '../domain/parse.ts'
import type { Fault } from '../domain/parse.ts'
import { seatsOf } from '../domain/roster.ts'
import type { Named } from '../domain/roster.ts'
import { add, all, get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { customerRoute, editing, failing, formPage, listPage } from './outcomes.ts'
import { notesOf, noting, removing, toCustomer } from './outcomes.ts'
import { scheduleOf } from './schedule.ts'

const adding = { adding: true }

export const overview: Handler = async (context) => {
  const { store, config } = context.app
  const pattern = new RegExp(config.cityPattern)
  const rows = await all<Row>(store, 'customer.overview', context.today)
  return listPage(context, 'overview', rows.map((row) => ({ ...row, cities: [cityOf(String(row.address), pattern)] })))
}

type View = Promise<Outcome | undefined>

type Seated = Named & { shift_id: number }

function seatedAt(rows: Seated[], shift_id: number): Named[] {
  return rows.filter((row) => row.shift_id === shift_id).map(({ id, name }) => ({ id, name }))
}

export async function customerView(context: Context, customer_id: number, error?: string): View {
  const { app } = context
  const customer = await get<Model>(app.store, 'customer.get', { id: customer_id })
  const home = customerRoute(customer_id)
  const city = cityOf(String(customer?.address), new RegExp(app.config.cityPattern))
  const tended = async (shifts: Slot[], range: Range) => {
    const seated = await all<Seated>(app.store, 'shift.seated', { ...range, customer_id })
    const candidates = await all<Seated>(app.store, 'shift.candidates', { ...range, customer_id, city })
    return shifts.map((shift) => {
      const assigned = seatedAt(seated, shift.id)
      const free = seatedAt(candidates, shift.id)
      return { ...shift, assigned, free, seats: seatsOf(assigned, shift.cleaners_needed) }
    })
  }
  const week = await scheduleOf(context, { period: 'week', cleaner_id: null, customer_id, root: home, home }, tended)
  if (!customer || !week) return undefined
  const recurrences = await all(app.store, 'recurrence.ofCustomer', { customer_id })
  const regulars = await all(app.store, 'regular.ofCustomer', { customer_id })
  const offered = await all(app.store, 'regular.offered', { customer_id, city })
  const notes = notesOf(app, home, customer)
  const model = { ...week, managed: true, customer, recurrences, regulars, offered, notes, error }
  return { page: 'customer', model, status: failing(error) }
}

export const customerPage: Handler = (context) => customerView(context, context.params.id)

export const newCustomer: Handler = () => formPage('customerform', {}, undefined, adding)

function refused(form: URLSearchParams, { error, wrong }: Fault, extra: Model): Outcome {
  return formPage('customerform', entered(form), error, { ...extra, wrong })
}

export const addCustomer: Handler = async ({ app, form, today }) => {
  const customer = parseNewCustomer(app.config, form)
  if (isFault(customer)) return refused(form, customer, adding)
  return toCustomer(await add(app.store, 'customer.add', { ...customer, customer_since: today.date }))
}

export const editCustomer = editing('customer.get', 'customerform')

export const changeCustomer: Handler = async ({ app, params, form }) => {
  const customer = parseCustomer(app.config, form)
  if (isFault(customer)) return refused(form, customer, params)
  await run(app.store, 'customer.change', { ...customer, id: params.id })
  return toCustomer(params.id)
}

export const removeCustomer = removing('customer.get', 'customer.remove', () => ({ go: '/customers' }))

export const noteCustomer = noting('customer.get', 'customer.note', toCustomer)

export const addRegular: Handler = async ({ app, params, form }) => {
  const cleaner_id = whole(form, 'cleaner')
  if (cleaner_id === undefined) return undefined
  await run(app.store, 'regular.add', { customer_id: params.id, cleaner_id })
  return toCustomer(params.id)
}

export const removeRegular = removing<{ customer_id: number }>('regular.get', 'regular.remove', (regular) => {
  return toCustomer(regular.customer_id)
})

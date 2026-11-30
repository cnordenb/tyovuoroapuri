import type { Context, Handler, Outcome } from '../app.ts'
import type { Slot } from '../domain/grid.ts'
import { cityOf } from '../domain/listing.ts'
import type { Row } from '../domain/listing.ts'
import { entered, parseCustomer, parseNewCustomer } from '../domain/parse.ts'
import { all, get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { status } from '../web.ts'
import { customerRoute, editing, formPage, listPage, notesOf, noting, removing, toCustomer } from './outcomes.ts'
import { scheduleOf } from './schedule.ts'

const adding = { adding: true }

export const overview: Handler = (context) => {
  const { store, config } = context.app
  const pattern = new RegExp(config.cityPattern)
  const rows = all<Row>(store, 'customer.overview', context.today)
  return listPage(context, 'overview', rows.map((row) => ({ ...row, city: cityOf(String(row.address), pattern) })))
}

export function customerView(context: Context, error?: string): Outcome | undefined {
  const { app, params } = context
  const customer_id = params.id
  const customer = get<Model>(app.store, 'customer.get', { id: customer_id })
  const home = customerRoute(customer_id)
  const tended = (shift: Slot) => ({
    ...shift,
    assigned: all(app.store, 'shift.assigned', { shift_id: shift.id }),
    free: all(app.store, 'shift.free', { shift_id: shift.id }),
  })
  const week = scheduleOf(context, { period: 'week', cleaner_id: null, customer_id, root: home, home }, tended)
  if (!customer || !week) return undefined
  const recurrences = all(app.store, 'recurrence.ofCustomer', { customer_id })
  const notes = notesOf(app, home, customer)
  const model = { ...week, managed: true, customer, recurrences, notes, error }
  return { page: 'customer', model, status: error === undefined ? status.ok : status.invalid }
}

export const customerPage: Handler = (context) => customerView(context)

export const newCustomer: Handler = () => formPage('customerform', {}, undefined, adding)

export const addCustomer: Handler = ({ app, form, today }) => {
  const customer = parseNewCustomer(app.config, form)
  if (!customer) return formPage('customerform', entered(form), 'invalid', adding)
  return toCustomer(run(app.store, 'customer.add', { ...customer, customer_since: today.date }))
}

export const editCustomer = editing('customer.get', 'customerform')

export const changeCustomer: Handler = ({ app, params, form }) => {
  const customer = parseCustomer(app.config, form)
  if (!customer) return formPage('customerform', entered(form), 'invalid')
  run(app.store, 'customer.change', { ...customer, id: params.id })
  return toCustomer(params.id)
}

export const removeCustomer = removing('customer.get', 'customer.remove', () => ({ go: '/customers' }))

export const noteCustomer = noting('customer.get', 'customer.note', toCustomer)

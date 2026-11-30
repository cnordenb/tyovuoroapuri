import type { App, Handler } from '../app.ts'
import { entered, parseRecurrence, parseShift, whole } from '../domain/parse.ts'
import { addRecurrence, assign } from '../domain/roster.ts'
import { get, run } from '../store.ts'
import { status } from '../web.ts'
import { editing, formPage, removing, toCustomer } from './outcomes.ts'

type Owned = { id: number; customer_id: number }

function customerExists(app: App, id: number): boolean {
  return get(app.store, 'customer.get', { id }) !== undefined
}

export const newShift: Handler = ({ app, params }) => {
  return customerExists(app, params.id) ? formPage('shiftform', {}) : undefined
}

export const addShift: Handler = ({ app, params, form }) => {
  if (!customerExists(app, params.id)) return undefined
  const shift = parseShift(app.config, form)
  if (!shift) return formPage('shiftform', entered(form), 'invalid')
  run(app.store, 'shift.add', { ...shift, customer_id: params.id, recurrence_id: null })
  return toCustomer(params.id)
}

export const editShift = editing('shift.get', 'shiftform')

export const changeShift: Handler = ({ app, params, form }) => {
  const old = get<Owned>(app.store, 'shift.get', params)
  if (!old) return undefined
  const shift = parseShift(app.config, form)
  if (!shift) return formPage('shiftform', entered(form), 'invalid')
  run(app.store, 'shift.change', { ...shift, id: old.id })
  return toCustomer(old.customer_id)
}

export const removeShift = removing<Owned>('shift.get', 'shift.remove', (shift) => toCustomer(shift.customer_id))

export const newRecurrence: Handler = ({ app, params }) => {
  return customerExists(app, params.id) ? formPage('recurrenceform', {}) : undefined
}

export const addRecurringShift: Handler = ({ app, params, form, today }) => {
  if (!customerExists(app, params.id)) return undefined
  const recurrence = parseRecurrence(app.config, form)
  if (!recurrence) return formPage('recurrenceform', entered(form), 'invalid')
  addRecurrence(app.store, { ...recurrence, customer_id: params.id }, today.date, app.config.horizonWeeks)
  return toCustomer(params.id)
}

export const removeRecurrence = removing<Owned>('recurrence.get', 'recurrence.remove', (recurrence) => {
  return toCustomer(recurrence.customer_id)
})

export const assignCleaner: Handler = ({ app, params, form }) => {
  const shift = get<Owned>(app.store, 'shift.get', params)
  const cleaner_id = whole(form, 'cleaner')
  if (!shift || cleaner_id === undefined) return undefined
  if (!get(app.store, 'cleaner.get', { id: cleaner_id })) return undefined
  const reason = assign(app.store, { shift_id: shift.id, cleaner_id }, whole(form, 'replaces'))
  if (reason === undefined) return toCustomer(shift.customer_id)
  return { page: 'notice', model: { reason, back: '/customers/' + shift.customer_id }, status: status.conflict }
}

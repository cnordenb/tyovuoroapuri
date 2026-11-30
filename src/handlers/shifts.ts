import type { App, Handler } from '../app.ts'
import { weekdayOf } from '../domain/dates.ts'
import { entered, parseRepeat, parseShift, whole } from '../domain/parse.ts'
import { addRecurrence, assign } from '../domain/roster.ts'
import { get, run } from '../store.ts'
import { status } from '../web.ts'
import { customerView } from './customers.ts'
import { editing, formPage, removing, toCustomer } from './outcomes.ts'

type Owned = { id: number; customer_id: number }

type Dated = Owned & { date: string }

function customerExists(app: App, id: number): boolean {
  return get(app.store, 'customer.get', { id }) !== undefined
}

export const addShift: Handler = (context) => {
  const { app, params, form, today } = context
  if (!customerExists(app, params.id)) return undefined
  const shift = parseShift(app.config, form)
  const repeat = parseRepeat(form)
  if (!shift || !repeat) return customerView(context, 'invalid')
  const { date, ...slot } = shift
  const { weekly, until_date } = repeat
  const rule = { ...slot, customer_id: params.id, weekday: weekdayOf(date), next_date: date, until_date }
  if (weekly) addRecurrence(app.store, rule, today.date, app.config.horizonWeeks)
  else run(app.store, 'shift.add', { ...shift, customer_id: params.id, recurrence_id: null })
  return toCustomer(params.id, date)
}

export const editShift = editing('shift.get', 'shiftform')

export const changeShift: Handler = ({ app, params, form }) => {
  const old = get<Owned>(app.store, 'shift.get', params)
  if (!old) return undefined
  const shift = parseShift(app.config, form)
  if (!shift) return formPage('shiftform', entered(form), 'invalid')
  run(app.store, 'shift.change', { ...shift, id: old.id })
  return toCustomer(old.customer_id, shift.date)
}

export const removeShift = removing<Dated>('shift.get', 'shift.remove', (shift) => {
  return toCustomer(shift.customer_id, shift.date)
})

export const removeRecurrence = removing<Owned>('recurrence.get', 'recurrence.remove', (recurrence) => {
  return toCustomer(recurrence.customer_id)
})

export const assignCleaner: Handler = ({ app, params, form }) => {
  const shift = get<Dated>(app.store, 'shift.get', params)
  const cleaner_id = whole(form, 'cleaner')
  if (!shift || cleaner_id === undefined) return undefined
  if (!get(app.store, 'cleaner.get', { id: cleaner_id })) return undefined
  const reason = assign(app.store, { shift_id: shift.id, cleaner_id }, whole(form, 'replaces'))
  if (reason === undefined) return toCustomer(shift.customer_id, shift.date)
  return { page: 'notice', model: { reason, back: '/customers/' + shift.customer_id }, status: status.conflict }
}

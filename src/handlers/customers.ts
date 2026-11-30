import type { Handler } from '../app.ts'
import { entered, parseCustomer } from '../domain/parse.ts'
import { all, get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { editing, formPage, removing, toCustomer } from './outcomes.ts'

export const overview: Handler = ({ app, today }) => {
  return { page: 'overview', model: { customers: all(app.store, 'customer.overview', today) } }
}

export const customerPage: Handler = ({ app, params, today }) => {
  const { store } = app
  const customer = get<Model>(store, 'customer.get', params)
  if (!customer) return undefined
  const upcoming = all<{ id: number }>(store, 'shift.upcoming', { customer_id: params.id, ...today })
  const shifts = upcoming.map((shift) => ({
    ...shift,
    assigned: all(store, 'shift.assigned', { shift_id: shift.id }),
    free: all(store, 'shift.free', { shift_id: shift.id }),
  }))
  const recurrences = all(store, 'recurrence.ofCustomer', { customer_id: params.id })
  return { page: 'customer', model: { customer, shifts, recurrences } }
}

export const newCustomer: Handler = () => formPage('customerform', {})

export const addCustomer: Handler = ({ app, form }) => {
  const customer = parseCustomer(app.config, form)
  if (!customer) return formPage('customerform', entered(form), 'invalid')
  return toCustomer(run(app.store, 'customer.add', customer))
}

export const editCustomer = editing('customer.get', 'customerform')

export const changeCustomer: Handler = ({ app, params, form }) => {
  const customer = parseCustomer(app.config, form)
  if (!customer) return formPage('customerform', entered(form), 'invalid')
  run(app.store, 'customer.change', { ...customer, id: params.id })
  return toCustomer(params.id)
}

export const removeCustomer = removing('customer.get', 'customer.remove', () => ({ go: '/customers' }))

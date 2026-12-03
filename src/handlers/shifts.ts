import type { Context, Handler } from '../app.ts'
import { isFault, parseRepeat, parseRule, parseShift, whole } from '../domain/parse.ts'
import type { Fault } from '../domain/parse.ts'
import { assign, changeRecurrence, makeShift, repeatShift } from '../domain/roster.ts'
import type { Rule } from '../domain/roster.ts'
import { get, run, transaction } from '../store.ts'
import { status } from '../web.ts'
import { customerView } from './customers.ts'
import { removing, toCustomer } from './outcomes.ts'

type Owned = { id: number; customer_id: number }

type Dated = Owned & { date: string; recurrence_id: number | null }

type Change<Old, Fields> = {
  find: string
  parse: (context: Context) => Fields | Fault
  apply: (context: Context, old: Old, fields: Fields) => Promise<string | undefined>
}

export const addShift: Handler = async (context) => {
  const { app, params, form } = context
  const customer = await get<{ address: string }>(app.store, 'customer.get', { id: params.id })
  if (!customer) return undefined
  const shift = parseShift(app.config, form)
  if (isFault(shift)) return customerView(context, params.id, shift.error)
  await makeShift(app, { ...shift, customer_id: params.id, recurrence_id: null }, customer.address)
  return toCustomer(params.id, shift.date)
}

function changing<Old extends Owned, Fields extends object>({ find, parse, apply }: Change<Old, Fields>): Handler {
  return async (context) => {
    const old = await get<Old>(context.app.store, find, context.params)
    if (!old) return undefined
    const fields = parse(context)
    if (isFault(fields)) return customerView(context, old.customer_id, fields.error)
    return toCustomer(old.customer_id, await apply(context, old, fields))
  }
}

function parseChange({ app, form }: Context) {
  const shift = parseShift(app.config, form)
  const repeat = parseRepeat(form)
  if (isFault(shift)) return shift
  return isFault(repeat) ? repeat : { shift, repeat }
}

export const changeShift = changing<Dated, Exclude<ReturnType<typeof parseChange>, Fault>>({
  find: 'shift.get',
  parse: parseChange,
  apply: ({ app, today }, old, { shift, repeat }) => {
    const { id, customer_id } = old
    const starts = repeat.weekly && old.recurrence_id === null
    return transaction(app.store, async (store) => {
      await run(store, 'shift.change', { ...shift, id })
      const held = { ...shift, id, customer_id }
      if (starts) await repeatShift({ config: app.config, store }, held, repeat.until_date, today.date)
      return shift.date
    })
  },
})

export const changeRule = changing<Owned, Rule>({
  find: 'recurrence.get',
  parse: ({ app, form }) => parseRule(app.config, form),
  apply: async ({ app, today }, old, rule) => {
    await changeRecurrence(app, old.id, rule, today)
    return undefined
  },
})

export const removeShift = removing<Dated>('shift.get', 'shift.remove', (shift) => {
  return toCustomer(shift.customer_id, shift.date)
})

export const removeRecurrence = removing<Owned>('recurrence.get', 'recurrence.remove', (recurrence) => {
  return toCustomer(recurrence.customer_id)
})

export const assignCleaner: Handler = async ({ app, params, form }) => {
  const shift = await get<Dated>(app.store, 'shift.get', params)
  const cleaner_id = whole(form, 'cleaner')
  if (!shift || cleaner_id === undefined) return undefined
  if (!(await get(app.store, 'cleaner.get', { id: cleaner_id }))) return undefined
  const reason = await assign(app, { shift_id: shift.id, cleaner_id }, whole(form, 'replaces'))
  if (reason === undefined) return toCustomer(shift.customer_id, shift.date)
  return { page: 'notice', model: { reason, back: '/customers/' + shift.customer_id }, status: status.conflict }
}

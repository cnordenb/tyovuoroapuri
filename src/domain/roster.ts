import type { Config } from '../config.ts'
import { add, all, get, run, transaction } from '../store.ts'
import type { Store } from '../store.ts'
import { addDays, addWeeks, weekdayOf, weeklyDates } from './dates.ts'
import type { Moment } from './dates.ts'
import { cityOf } from './listing.ts'
import { hashPassword } from './password.ts'

export type Slot = { start_time: string; end_time: string; cleaners_needed: number }

type NewRecurrence = Slot & {
  customer_id: number
  weekday: number
  next_date: string
  until_date: string | null
}

export type Rule = Slot & { until_date: string | null }

type Held = Slot & { id: number; customer_id: number; date: string }

type NewShift = Slot & { customer_id: number; recurrence_id: number | null; date: string }

export type Person = { name: string; phone: string; email: string; cities: string[]; username: string }

type Pair = { shift_id: number; cleaner_id: number }

export type Named = { id: number; name: string }

type Due = Slot & {
  id: number
  customer_id: number
  weekday: number
  first_date: string
  last_date: string
  address: string
}

export type Ground = { config: Config; store: Store }

function atomic<Result>(ground: Ground, work: (inside: Ground) => Promise<Result>): Promise<Result> {
  return transaction(ground.store, (store) => work({ config: ground.config, store }))
}

async function cityOfShift({ config, store }: Ground, shift_id: number): Promise<string> {
  const place = await get<{ address: string }>(store, 'shift.address', { shift_id })
  return cityOf(place?.address ?? '', new RegExp(config.cityPattern))
}

export function makeShift(ground: Ground, shift: NewShift, address: string): Promise<number> {
  const city = cityOf(address, new RegExp(ground.config.cityPattern))
  return atomic(ground, async (inside) => {
    const shift_id = await add(inside.store, 'shift.add', shift)
    await run(inside.store, 'regular.assign', { shift_id, city })
    return shift_id
  })
}

async function generate(ground: Ground, due: Due, horizon: string): Promise<void> {
  const { id, customer_id, weekday, first_date, last_date, address, ...slot } = due
  for (const date of weeklyDates(weekday, first_date, last_date)) {
    await makeShift(ground, { customer_id, recurrence_id: id, date, ...slot }, address)
  }
  await run(ground.store, 'recurrence.advance', { id, next_date: addDays(horizon, 1) })
}

export async function extendRecurrences(ground: Ground, today: string): Promise<void> {
  const horizon = addWeeks(today, ground.config.horizonWeeks)
  const span = { today, horizon }
  const waiting = await all<Due>(ground.store, 'recurrence.due', span)
  if (waiting.length === 0) return
  await atomic(ground, async (inside) => {
    for (const due of await all<Due>(inside.store, 'recurrence.due', span)) await generate(inside, due, horizon)
  })
}

export function addRecurrence(ground: Ground, recurrence: NewRecurrence, today: string): Promise<number> {
  return atomic(ground, async (inside) => {
    const id = await add(inside.store, 'recurrence.add', recurrence)
    await extendRecurrences(inside, today)
    return id
  })
}

export function repeatShift(ground: Ground, shift: Held, until: string | null, today: string): Promise<void> {
  const { id, date, ...rest } = shift
  return atomic(ground, async (inside) => {
    const rule = { ...rest, weekday: weekdayOf(date), next_date: addWeeks(date, 1), until_date: until }
    await run(inside.store, 'shift.adopt', { id, recurrence_id: await add(inside.store, 'recurrence.add', rule) })
    await extendRecurrences(inside, today)
  })
}

async function rewind(store: Store, id: number): Promise<void> {
  for (const { date } of await all<{ date: string }>(store, 'shift.lastOfRecurrence', { recurrence_id: id })) {
    await run(store, 'recurrence.advance', { id, next_date: addDays(date, 1) })
  }
}

export function changeRecurrence(ground: Ground, id: number, rule: Rule, moment: Moment): Promise<void> {
  const { until_date, ...slot } = rule
  return atomic(ground, async (inside) => {
    await run(inside.store, 'recurrence.change', { ...rule, id })
    await run(inside.store, 'recurrence.retime', { ...slot, id, date: moment.date, time: moment.time })
    await run(inside.store, 'recurrence.trim', { id, until_date })
    await rewind(inside.store, id)
    await extendRecurrences(inside, moment.date)
  })
}

export function seatsOf(assigned: Named[], needed: number) {
  const vacant = Array.from({ length: needed - assigned.length }, () => ({ holder: '', holder_id: '' }))
  const held = assigned.map(({ id, name }) => ({ holder: name, holder_id: String(id) }))
  return [...held, ...vacant].map((seat, place) => ({ ...seat, place }))
}

export async function assign(ground: Ground, pair: Pair, replaces?: number): Promise<string | undefined> {
  const city = await cityOfShift(ground, pair.shift_id)
  const blocked = await get<{ reason: string }>(ground.store, 'assignment.blocked', { ...pair, city })
  if (blocked) return blocked.reason
  await atomic(ground, async ({ store }) => {
    if (replaces !== undefined) await run(store, 'assignment.remove', { ...pair, cleaner_id: replaces })
    await run(store, 'assignment.add', pair)
  })
}

export async function usernameTaken(store: Store, username: string, cleanerId?: number): Promise<boolean> {
  const holder = await get<{ cleaner_id: number | null }>(store, 'account.byUsername', { username })
  return holder !== undefined && holder.cleaner_id !== cleanerId
}

type Login = { username: string; password: string; cleaner_id: number | null }

export async function addAccount({ config, store }: Ground, login: Login): Promise<void> {
  const { password, ...account } = login
  const password_hash = await hashPassword(config, password)
  await run(store, 'account.add', { ...account, password_hash, language: config.defaultLanguage })
}

async function serve(store: Store, id: number, cities: string[]): Promise<void> {
  await run(store, 'cleaner.leave', { id })
  for (const city of cities) await run(store, 'cleaner.serve', { id, city })
}

export function addCleaner(ground: Ground, person: Person, password: string): Promise<number> {
  const { username, cities, ...cleaner } = person
  return atomic(ground, async (inside) => {
    const id = await add(inside.store, 'cleaner.add', cleaner)
    await serve(inside.store, id, cities)
    await addAccount(inside, { username, password, cleaner_id: id })
    return id
  })
}

export function changeCleaner(ground: Ground, id: number, person: Person, password: string | null): Promise<void> {
  const { username, cities, ...cleaner } = person
  return atomic(ground, async ({ config, store }) => {
    await run(store, 'cleaner.change', { ...cleaner, id })
    await serve(store, id, cities)
    await run(store, 'account.rename', { username, cleaner_id: id })
    if (password === null) return
    await run(store, 'account.setPassword', { password_hash: await hashPassword(config, password), cleaner_id: id })
  })
}

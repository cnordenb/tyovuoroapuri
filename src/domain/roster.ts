import type { Config } from '../config.ts'
import { add, all, get, run, transaction } from '../store.ts'
import type { Store } from '../store.ts'
import { addDays, addWeeks, weekdayOf, weeklyDates } from './dates.ts'
import type { Moment } from './dates.ts'
import { cityOf } from './listing.ts'
import { hashPassword } from './password.ts'

export type Slot = { start_time: string; end_time: string; cleaners_needed: number }

export type NewRecurrence = Slot & {
  customer_id: number
  weekday: number
  next_date: string
  until_date: string | null
}

export type Rule = Slot & { until_date: string | null }

export type Held = Slot & { id: number; customer_id: number; date: string }

export type NewShift = Slot & { customer_id: number; recurrence_id: number | null; date: string }

export type Person = { name: string; phone: string; email: string; cities: string[]; username: string }

export type Pair = { shift_id: number; cleaner_id: number }

export type Named = { id: number; name: string }

type Due = Slot & { id: number; customer_id: number; weekday: number; first_date: string; last_date: string }

function cityOfShift(config: Config, store: Store, shift_id: number): string {
  const place = get<{ address: string }>(store, 'shift.address', { shift_id })
  return cityOf(place?.address ?? '', new RegExp(config.cityPattern))
}

export function makeShift(config: Config, store: Store, shift: NewShift): number {
  return transaction(store, () => {
    const shift_id = add(store, 'shift.add', shift)
    run(store, 'regular.assign', { shift_id, city: cityOfShift(config, store, shift_id) })
    return shift_id
  })
}

function generate(config: Config, store: Store, due: Due, horizon: string): void {
  const { id, customer_id, weekday, first_date, last_date, ...slot } = due
  for (const date of weeklyDates(weekday, first_date, last_date)) {
    makeShift(config, store, { customer_id, recurrence_id: id, date, ...slot })
  }
  run(store, 'recurrence.advance', { id, next_date: addDays(horizon, 1) })
}

export function extendRecurrences(config: Config, store: Store, today: string): void {
  const horizon = addWeeks(today, config.horizonWeeks)
  const due = all<Due>(store, 'recurrence.due', { today, horizon })
  if (due.length === 0) return
  transaction(store, () => due.forEach((recurrence) => generate(config, store, recurrence, horizon)))
}

export function addRecurrence(config: Config, store: Store, recurrence: NewRecurrence, today: string): number {
  return transaction(store, () => {
    const id = add(store, 'recurrence.add', recurrence)
    extendRecurrences(config, store, today)
    return id
  })
}

export function repeatShift(config: Config, store: Store, shift: Held, until: string | null, today: string): void {
  const { id, date, ...rest } = shift
  transaction(store, () => {
    const rule = { ...rest, weekday: weekdayOf(date), next_date: addWeeks(date, 1), until_date: until }
    run(store, 'shift.adopt', { id, recurrence_id: add(store, 'recurrence.add', rule) })
    extendRecurrences(config, store, today)
  })
}

function rewind(store: Store, id: number): void {
  const last = all<{ date: string }>(store, 'shift.lastOfRecurrence', { recurrence_id: id })
  last.forEach(({ date }) => run(store, 'recurrence.advance', { id, next_date: addDays(date, 1) }))
}

export function changeRecurrence(config: Config, store: Store, id: number, rule: Rule, moment: Moment): void {
  const { until_date, ...slot } = rule
  transaction(store, () => {
    run(store, 'recurrence.change', { ...rule, id })
    run(store, 'recurrence.retime', { ...slot, id, date: moment.date, time: moment.time })
    run(store, 'recurrence.trim', { id, until_date })
    rewind(store, id)
    extendRecurrences(config, store, moment.date)
  })
}

export function seatsOf(assigned: Named[], needed: number) {
  const vacant = Array.from({ length: needed - assigned.length }, () => ({ holder: '', holder_id: '' }))
  return [...assigned.map(({ id, name }) => ({ holder: name, holder_id: String(id) })), ...vacant]
}

export function assign(config: Config, store: Store, pair: Pair, replaces?: number): string | undefined {
  const city = cityOfShift(config, store, pair.shift_id)
  const blocked = get<{ reason: string }>(store, 'assignment.blocked', { ...pair, city })
  if (blocked) return blocked.reason
  transaction(store, () => {
    if (replaces !== undefined) run(store, 'assignment.remove', { shift_id: pair.shift_id, cleaner_id: replaces })
    run(store, 'assignment.add', pair)
  })
}

export function usernameTaken(store: Store, username: string, cleanerId?: number): boolean {
  const holder = get<{ cleaner_id: number | null }>(store, 'account.byUsername', { username })
  return holder !== undefined && holder.cleaner_id !== cleanerId
}

export function addAccount(config: Config, store: Store, username: string, password: string, cleanerId?: number): void {
  run(store, 'account.add', {
    username,
    password_hash: hashPassword(config, password),
    language: config.defaultLanguage,
    cleaner_id: cleanerId ?? null,
  })
}

function serve(store: Store, id: number, cities: string[]): void {
  run(store, 'cleaner.leave', { id })
  cities.forEach((city) => run(store, 'cleaner.serve', { id, city }))
}

export function addCleaner(config: Config, store: Store, person: Person, password: string): number {
  const { username, cities, ...cleaner } = person
  return transaction(store, () => {
    const id = add(store, 'cleaner.add', cleaner)
    serve(store, id, cities)
    addAccount(config, store, username, password, id)
    return id
  })
}

export function changeCleaner(config: Config, store: Store, id: number, person: Person, password: string | null): void {
  const { username, cities, ...cleaner } = person
  transaction(store, () => {
    run(store, 'cleaner.change', { ...cleaner, id })
    serve(store, id, cities)
    run(store, 'account.rename', { username, cleaner_id: id })
    if (password === null) return
    run(store, 'account.setPassword', { password_hash: hashPassword(config, password), cleaner_id: id })
  })
}

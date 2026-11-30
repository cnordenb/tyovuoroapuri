import type { Config } from '../config.ts'
import { all, get, run, transaction } from '../store.ts'
import type { Store } from '../store.ts'
import { addDays, addWeeks, weeklyDates } from './dates.ts'
import { hashPassword } from './password.ts'

export type Slot = { start_time: string; end_time: string; cleaners_needed: number }

export type NewRecurrence = Slot & {
  customer_id: number
  weekday: number
  next_date: string
  until_date: string | null
}

export type Person = { name: string; phone: string; email: string; city: string; username: string }

export type Pair = { shift_id: number; cleaner_id: number }

type Due = Slot & { id: number; customer_id: number; weekday: number; first_date: string; last_date: string }

function generate(store: Store, due: Due, horizon: string): void {
  const { id, customer_id, weekday, first_date, last_date, ...slot } = due
  for (const date of weeklyDates(weekday, first_date, last_date)) {
    run(store, 'shift.add', { customer_id, recurrence_id: id, date, ...slot })
  }
  run(store, 'recurrence.advance', { id, next_date: addDays(horizon, 1) })
}

export function extendRecurrences(store: Store, today: string, horizonWeeks: number): void {
  const horizon = addWeeks(today, horizonWeeks)
  const due = all<Due>(store, 'recurrence.due', { today, horizon })
  if (due.length === 0) return
  transaction(store, () => due.forEach((recurrence) => generate(store, recurrence, horizon)))
}

export function addRecurrence(store: Store, recurrence: NewRecurrence, today: string, horizonWeeks: number): number {
  return transaction(store, () => {
    const id = run(store, 'recurrence.add', recurrence)
    extendRecurrences(store, today, horizonWeeks)
    return id
  })
}

export function assign(store: Store, pair: Pair, replaces?: number): string | undefined {
  const blocked = get<{ reason: string }>(store, 'assignment.blocked', pair)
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

export function addCleaner(config: Config, store: Store, person: Person, password: string): number {
  const { username, city, ...cleaner } = person
  return transaction(store, () => {
    const id = run(store, 'cleaner.add', cleaner)
    run(store, 'cleaner.home', { id, city })
    addAccount(config, store, username, password, id)
    return id
  })
}

export function changeCleaner(config: Config, store: Store, id: number, person: Person, password: string | null): void {
  const { username, city, ...cleaner } = person
  transaction(store, () => {
    run(store, 'cleaner.change', { ...cleaner, id })
    run(store, 'cleaner.home', { id, city })
    run(store, 'account.rename', { username, cleaner_id: id })
    if (password === null) return
    run(store, 'account.setPassword', { password_hash: hashPassword(config, password), cleaner_id: id })
  })
}

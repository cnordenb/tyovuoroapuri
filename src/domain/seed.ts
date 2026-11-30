import type { Config } from '../config.ts'
import { all, get, run, transaction } from '../store.ts'
import type { Store } from '../store.ts'
import { addDays } from './dates.ts'
import { addAccount, addCleaner, addRecurrence, assign } from './roster.ts'
import type { Person, Slot } from './roster.ts'

type Staffed = { cleaners: string[] }

type SeedCleaner = Person & { password: string; absences: { from_in_days: number; to_in_days: number }[] }

type SeedCustomer = {
  name: string
  address: string
  contact: string
  customer_since: string
  shifts: (Slot & Staffed & { in_days: number })[]
  recurrences: (Slot & Staffed & { weekday: number })[]
}

export type Seed = {
  supervisors: { username: string; password: string }[]
  cleaners: SeedCleaner[]
  customers: SeedCustomer[]
}

type Ground = { config: Config; store: Store; today: string; ids: Map<string, number> }

function plantCleaner(config: Config, store: Store, today: string, cleaner: SeedCleaner): number {
  const { password, absences, ...person } = cleaner
  const cleaner_id = addCleaner(config, store, person, password)
  for (const absence of absences) {
    const from_date = addDays(today, absence.from_in_days)
    run(store, 'absence.add', { cleaner_id, from_date, to_date: addDays(today, absence.to_in_days) })
  }
  return cleaner_id
}

function staff(ground: Ground, shift_id: number, usernames: string[]): void {
  for (const username of usernames) {
    const cleaner_id = ground.ids.get(username)
    if (cleaner_id === undefined) throw new Error(username)
    assign(ground.store, { shift_id, cleaner_id })
  }
}

function plantCustomer(ground: Ground, customer: SeedCustomer): void {
  const { store, today, config } = ground
  const { shifts, recurrences, ...details } = customer
  const customer_id = run(store, 'customer.add', details)
  for (const { in_days, cleaners, ...slot } of shifts) {
    const date = addDays(today, in_days)
    staff(ground, run(store, 'shift.add', { customer_id, recurrence_id: null, date, ...slot }), cleaners)
  }
  for (const { cleaners, ...rule } of recurrences) {
    const recurrence = { customer_id, next_date: today, until_date: null, ...rule }
    const recurrence_id = addRecurrence(store, recurrence, today, config.horizonWeeks)
    const made = all<{ id: number }>(store, 'shift.ofRecurrence', { recurrence_id })
    made.forEach((shift) => staff(ground, shift.id, cleaners))
  }
}

export function plant(config: Config, store: Store, seed: Seed, today: string): void {
  if (get(store, 'account.any')) return
  transaction(store, () => {
    seed.supervisors.forEach(({ username, password }) => addAccount(config, store, username, password))
    const ids = new Map(seed.cleaners.map((cleaner) => [cleaner.username, plantCleaner(config, store, today, cleaner)]))
    seed.customers.forEach((customer) => plantCustomer({ config, store, today, ids }, customer))
  })
}

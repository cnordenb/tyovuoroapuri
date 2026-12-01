import type { Config } from '../config.ts'
import { add, get, run, transaction } from '../store.ts'
import type { Store } from '../store.ts'
import { addDays, weeklyDates } from './dates.ts'
import { addAccount, addCleaner, addRecurrence, assign, makeShift } from './roster.ts'
import type { Ground, Person, Slot } from './roster.ts'

type Dated = { date: string } | { in_days: number }

type SeedShift = Slot & Dated & { cleaners?: string[] }

type Planned = Slot & { weekday: number; since?: string }

type SeedCleaner = Person & { password: string; absences: { from_in_days: number; to_in_days: number }[] }

type SeedCustomer = {
  name: string
  address: string
  contact: string
  customer_since: string
  shifts: SeedShift[]
  recurrences: Planned[]
  regulars?: string[]
}

export type Seed = {
  supervisors: { username: string; password: string }[]
  cleaners: SeedCleaner[]
  customers: SeedCustomer[]
}

type Bed = Ground & { today: string; ids: Map<string, number> }

async function plantCleaner(ground: Ground, today: string, cleaner: SeedCleaner): Promise<number> {
  const { password, absences, ...person } = cleaner
  const cleaner_id = await addCleaner(ground, { ...person, cities: [] }, password)
  for (const absence of absences) {
    const from_date = addDays(today, absence.from_in_days)
    await run(ground.store, 'absence.add', { cleaner_id, from_date, to_date: addDays(today, absence.to_in_days) })
  }
  return cleaner_id
}

function idOf(bed: Bed, username: string): number {
  const cleaner_id = bed.ids.get(username)
  if (cleaner_id === undefined) throw new Error(username)
  return cleaner_id
}

async function staff(bed: Bed, shift_id: number, usernames: string[]): Promise<void> {
  for (const username of usernames) await assign(bed, { shift_id, cleaner_id: idOf(bed, username) })
}

function dateOf(today: string, dated: Dated): string {
  return 'date' in dated ? dated.date : addDays(today, dated.in_days)
}

async function plantShift(bed: Bed, customer_id: number, planned: SeedShift): Promise<void> {
  const { cleaners = [], ...slot } = planned
  const shift = { customer_id, recurrence_id: null, ...slot, date: dateOf(bed.today, planned) }
  await staff(bed, await makeShift(bed, shift), cleaners)
}

async function plantRecurrence(bed: Bed, customer_id: number, planned: Planned): Promise<void> {
  const { since = bed.today, weekday, ...slot } = planned
  const rule = { customer_id, weekday, next_date: bed.today, until_date: null, ...slot }
  const recurrence_id = await addRecurrence(bed, rule, bed.today)
  for (const date of weeklyDates(weekday, since, addDays(bed.today, -1))) {
    await makeShift(bed, { customer_id, recurrence_id, date, ...slot })
  }
}

async function plantCustomer(bed: Bed, customer: SeedCustomer): Promise<void> {
  const { shifts, recurrences, regulars = [], ...details } = customer
  const customer_id = await add(bed.store, 'customer.add', details)
  for (const username of regulars) {
    await run(bed.store, 'regular.add', { customer_id, cleaner_id: idOf(bed, username) })
  }
  for (const planned of shifts) await plantShift(bed, customer_id, planned)
  for (const planned of recurrences) await plantRecurrence(bed, customer_id, planned)
}

async function settle(store: Store, cleaners: SeedCleaner[]): Promise<void> {
  if (await get(store, 'cleaner.placed')) return
  for (const { username, cities } of cleaners) {
    for (const city of cities) await run(store, 'cleaner.settle', { username, city })
  }
}

async function sow(ground: Ground, seed: Seed, today: string): Promise<void> {
  for (const login of seed.supervisors) await addAccount(ground, { ...login, cleaner_id: null })
  const ids = new Map<string, number>()
  for (const cleaner of seed.cleaners) ids.set(cleaner.username, await plantCleaner(ground, today, cleaner))
  await settle(ground.store, seed.cleaners)
  for (const customer of seed.customers) await plantCustomer({ ...ground, today, ids }, customer)
}

export function plant(config: Config, store: Store, seed: Seed, today: string): Promise<void> {
  return transaction(store, async (inside) => {
    if (await get(inside, 'account.any')) return settle(inside, seed.cleaners)
    return sow({ config, store: inside }, seed, today)
  })
}

import { isRecord } from '../config.ts'
import type { Config } from '../config.ts'
import { add, get, run, transaction } from '../store.ts'
import type { Store } from '../store.ts'
import { addDays, weeklyDates } from './dates.ts'
import { addAccount, addCleaner, addRecurrence, assign, makeShift } from './roster.ts'
import type { Ground, Person, Slot } from './roster.ts'

const seedName = 'seed'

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

type Seed = {
  supervisors: { username: string; password: string }[]
  cleaners: SeedCleaner[]
  customers: SeedCustomer[]
}

type Check = (value: unknown) => boolean

const text: Check = (value) => typeof value === 'string'

const number: Check = (value) => typeof value === 'number'

const optional = (check: Check): Check => (value) => value === undefined || check(value)

const list = (check: Check): Check => (value) => Array.isArray(value) && value.every(check)

const both = (first: Check, second: Check): Check => (value) => first(value) && second(value)

function shaped(checks: Record<string, Check>): Check {
  return (value) => isRecord(value) && Object.entries(checks).every(([key, check]) => check(value[key]))
}

const dated: Check = (value) => isRecord(value) && (text(value.date) || number(value.in_days))

const slot = { start_time: text, end_time: text, cleaners_needed: number }

const login = { username: text, password: text }

const person = { name: text, phone: text, email: text, cities: list(text) }

const away = shaped({ from_in_days: number, to_in_days: number })

const seedShift = both(dated, shaped({ ...slot, cleaners: optional(list(text)) }))

const planned = shaped({ ...slot, weekday: number, since: optional(text) })

const seedCustomer = shaped({
  name: text,
  address: text,
  contact: text,
  customer_since: text,
  shifts: list(seedShift),
  recurrences: list(planned),
  regulars: optional(list(text)),
})

const seedCleaner = shaped({ ...login, ...person, absences: list(away) })

const seed = shaped({ supervisors: list(shaped(login)), cleaners: list(seedCleaner), customers: list(seedCustomer) })

function isSeed(value: unknown): value is Seed {
  return seed(value)
}

export function toSeed(raw: unknown): Seed {
  if (!isSeed(raw)) throw new Error(seedName)
  return raw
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

type Home = { customer_id: number; address: string }

async function plantShift(bed: Bed, { customer_id, address }: Home, planned: SeedShift): Promise<void> {
  const { cleaners = [], ...slot } = planned
  const shift = { customer_id, recurrence_id: null, ...slot, date: dateOf(bed.today, planned) }
  await staff(bed, await makeShift(bed, shift, address), cleaners)
}

async function plantRecurrence(bed: Bed, { customer_id, address }: Home, planned: Planned): Promise<void> {
  const { since = bed.today, weekday, ...slot } = planned
  const rule = { customer_id, weekday, next_date: bed.today, until_date: null, ...slot }
  const recurrence_id = await addRecurrence(bed, rule, bed.today)
  for (const date of weeklyDates(weekday, since, addDays(bed.today, -1))) {
    await makeShift(bed, { customer_id, recurrence_id, date, ...slot }, address)
  }
}

async function plantCustomer(bed: Bed, customer: SeedCustomer): Promise<void> {
  const { shifts, recurrences, regulars = [], ...details } = customer
  const customer_id = await add(bed.store, 'customer.add', details)
  for (const username of regulars) {
    await run(bed.store, 'regular.add', { customer_id, cleaner_id: idOf(bed, username) })
  }
  const home = { customer_id, address: details.address }
  for (const planned of shifts) await plantShift(bed, home, planned)
  for (const planned of recurrences) await plantRecurrence(bed, home, planned)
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

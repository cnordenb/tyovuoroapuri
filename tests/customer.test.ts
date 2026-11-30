import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../locales/fi.json' with { type: 'json' }
import { addDays, addWeeks, showDate, weekdayOf } from '../src/domain/dates.ts'
import { actions, cells, config, dated, fixture, follow, idOf, optionOf, rows } from './support/harness.ts'
import { setup, signIn, supervising, supervisor, today } from './support/harness.ts'
import type { Client } from './support/harness.ts'

const [first, second, third] = fixture.customers
const [aino, bertil, cecilia] = fixture.cleaners
const { inputs } = setup
const assigning = '/assign'
const removingShift = 'shifts/\\d+/remove'
const removingCustomer = 'customers/\\d+/remove'

async function recurring(client: Client): Promise<void> {
  const { in_days, ...slot } = inputs.shift
  const form = await follow(client, first.name, fi.recurrence.add)
  await client.post(form.route, { ...slot, weekday: String(weekdayOf(today)), next_date: today })
}

function shown(day: string): string {
  return showDate(day, config.dayFormat, Object.values(fi.weekday)[weekdayOf(day) - 1])
}

function weekly(from: string, count: number): string[] {
  return Array.from({ length: count }, (_, week) => shown(addWeeks(from, week)))
}

function recurringDays(body: string): string[] {
  const others = first.shifts.map((shift) => shown(addDays(today, shift.in_days)))
  return cells(body, 'day').filter((day) => !others.includes(day))
}

test(async function test_13_customer_page_lists_the_upcoming_shifts(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.equal(rows(page.body, 'shifts').length, first.shifts.filter((shift) => shift.in_days >= 0).length)
})

test(async function test_14_shift_states_how_many_cleaners_it_needs(context) {
  const { page } = await follow(await supervising(context), second.name)
  assert.deepEqual(cells(page.body, 'needed'), second.shifts.map((shift) => String(shift.cleaners_needed)))
})

test(async function test_15_supervisor_assigns_a_cleaner_on_the_customer_page(context) {
  const client = await supervising(context)
  const { route, page } = await follow(client, third.name)
  await client.post(actions(page.body, assigning)[0], { cleaner: optionOf(page.body, aino.name) })
  assert.deepEqual(cells((await client.get(route)).body, 'assigned'), [aino.name])
})

test(async function test_16_supervisor_reassigns_a_shift_to_another_cleaner(context) {
  const client = await supervising(context)
  const { route, page } = await follow(client, first.name)
  const fields = { cleaner: optionOf(page.body, cecilia.name), replaces: optionOf(page.body, aino.name) }
  await client.post(actions(page.body, assigning)[0], fields)
  assert.equal(cells((await client.get(route)).body, 'assigned')[0], cecilia.name)
})

test(async function test_17_cleaner_with_an_overlapping_shift_is_not_assigned(context) {
  const client = await supervising(context)
  const cleaner = idOf((await follow(client, fi.nav.cleaners, aino.name)).route)
  const { route, page } = await follow(client, second.name)
  await client.post(actions(page.body, assigning)[0], { cleaner })
  assert.deepEqual(cells((await client.get(route)).body, 'assigned'), [bertil.name])
})

test(async function test_18_absent_cleaner_is_not_assigned(context) {
  const client = await supervising(context)
  const cleaner = idOf((await follow(client, fi.nav.cleaners, cecilia.name)).route)
  const { route, page } = await follow(client, third.name)
  await client.post(actions(page.body, assigning)[0], { cleaner })
  assert.deepEqual(cells((await client.get(route)).body, 'assigned'), [''])
})

test(async function test_19_supervisor_adds_a_one_off_shift(context) {
  const client = await supervising(context)
  const form = await follow(client, third.name, fi.shift.add)
  await client.post(form.route, dated(inputs.shift))
  const { page } = await follow(client, third.name)
  assert.equal(rows(page.body, 'shifts').length, third.shifts.length + 1)
})

test(async function test_20_supervisor_adds_a_weekly_recurring_shift(context) {
  const client = await supervising(context)
  await recurring(client)
  const { page } = await follow(client, first.name)
  assert.deepEqual(recurringDays(page.body), weekly(today, config.horizonWeeks + 1))
})

test(async function test_21_recurring_shift_goes_on_weekly_as_time_passes(context) {
  const client = await supervising(context)
  await recurring(client)
  client.later()
  await signIn(client, supervisor)
  const { page } = await follow(client, first.name)
  assert.deepEqual(recurringDays(page.body), weekly(addWeeks(today, 1), config.horizonWeeks + 1))
})

test(async function test_22_supervisor_changes_a_shift(context) {
  const client = await supervising(context)
  const form = await follow(client, third.name, fi.shift.change)
  await client.post(form.route, dated(inputs.change))
  const { page } = await follow(client, third.name)
  assert.ok(rows(page.body, 'shifts')[0].includes(inputs.change.start_time))
})

test(async function test_23_supervisor_removes_a_shift(context) {
  const client = await supervising(context)
  const { route, page } = await follow(client, third.name)
  await client.post(actions(page.body, removingShift)[0])
  assert.equal(rows((await client.get(route)).body, 'shifts').length, third.shifts.length - 1)
})

test(async function test_24_supervisor_adds_a_customer(context) {
  const client = await supervising(context)
  await client.post((await follow(client, fi.customer.add)).route, inputs.customer)
  const { page } = await follow(client)
  assert.equal(rows(page.body, 'overview').length, fixture.customers.length + 1)
})

test(async function test_25_supervisor_changes_a_customer(context) {
  const client = await supervising(context)
  const { route } = await follow(client, first.name)
  await client.post((await follow(client, first.name, fi.customer.change)).route, inputs.customer)
  assert.ok((await client.get(route)).body.includes(inputs.customer.address))
})

test(async function test_26_supervisor_removes_a_customer(context) {
  const client = await supervising(context)
  const { page } = await follow(client, first.name)
  await client.post(actions(page.body, removingCustomer)[0])
  assert.equal(rows((await follow(client)).page.body, 'overview').length, fixture.customers.length - 1)
})

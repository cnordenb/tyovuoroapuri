import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../locales/fi.json' with { type: 'json' }
import { showDate } from '../src/domain/dates.ts'
import { config, fixture, linkTo, rows, supervising } from './support/harness.ts'

const [first, second] = fixture.customers

async function overview(context: TestContext): Promise<string[]> {
  const client = await supervising(context)
  return rows((await client.get('/customers')).body, 'overview')
}

function rowOf(list: string[], name: string): string {
  return list.find((row) => row.startsWith(name)) ?? ''
}

test(async function test_031_customers_page_shows_the_supervisor_every_customer(context) {
  const list = await overview(context)
  assert.deepEqual(fixture.customers.filter((customer) => rowOf(list, customer.name) === ''), [])
})

test(async function test_032_overview_has_one_row_for_each_customer(context) {
  assert.equal((await overview(context)).length, fixture.customers.length)
})

test(async function test_033_overview_lists_unassigned_customers_first(context) {
  const open = (await overview(context)).map((row) => row.endsWith(fi.status.unassigned))
  assert.deepEqual(open, [...open].sort().reverse())
})

test(async function test_034_overview_row_shows_customer_since(context) {
  const since = showDate(first.customer_since, config.dateFormat)
  assert.ok(rowOf(await overview(context), first.name).includes(since))
})

test(async function test_035_overview_row_shows_the_time_of_the_next_upcoming_shift(context) {
  const next = first.shifts.find((shift) => shift.in_days >= 0)
  assert.ok(rowOf(await overview(context), first.name).includes(next?.start_time ?? first.name))
})

test(async function test_036_overview_row_shows_the_status_of_the_next_upcoming_shift(context) {
  assert.ok(rowOf(await overview(context), first.name).endsWith(fi.status.assigned))
})

test(async function test_037_shift_short_of_cleaners_counts_as_unassigned(context) {
  assert.ok(rowOf(await overview(context), second.name).endsWith(fi.status.unassigned))
})

test(async function test_038_overview_row_opens_the_page_of_its_customer(context) {
  const client = await supervising(context)
  const page = await client.get(linkTo((await client.get('/customers')).body, first.name))
  assert.ok(page.body.includes(first.address))
})

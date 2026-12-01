import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../locales/fi.json' with { type: 'json' }
import { addDays, addWeeks, pathOf, weekdayOf } from '../src/domain/dates.ts'
import { actions, cells, config, dated, fixture, follow, linkTo, links, parts } from './support/harness.ts'
import { setup, supervising, text, today, upcoming } from './support/harness.ts'
import type { Client } from './support/harness.ts'

const [first, second, third] = fixture.customers
const { inputs, shown } = setup
const quiet = ['', 'week', pathOf(addWeeks(today, config.horizonWeeks + 1))].join('/')
const tomorrow = ['', 'day', pathOf(addDays(today, 1))].join('/')
const periods = ['day', 'week', 'month'] as const
const dayLink = /\/day\/([\d/]+)"/g
const addingShift = '/shifts'
const daysPerWeek = 7

function cityOf(address: string): string {
  return address.slice(address.lastIndexOf(' ') + 1)
}

function named(body: string): string[] {
  return parts(body, 'p', 'class="period').map(text)
}

async function stepped(client: Client, label: string): Promise<string[]> {
  const names: string[] = []
  for (const period of periods) {
    const page = await client.get(linkTo((await client.get('/' + period)).body, label))
    names.push(...named(page.body))
  }
  return names
}

test(async function test_039_week_without_shifts_shows_the_hours_from_08_to_18(context) {
  const client = await supervising(context)
  assert.deepEqual(cells((await client.get(quiet)).body, 'hour'), setup.shown.hours)
})

test(async function test_040_schedule_is_viewed_by_day_week_or_month(context) {
  const client = await supervising(context)
  const current: string[] = []
  for (const period of periods) {
    const [tabs] = parts((await client.get('/' + period)).body, 'nav', 'class="tabs"')
    current.push(...parts(tabs, 'span', 'aria-current="page"'))
  }
  assert.deepEqual(current, periods.map((period) => fi.schedule[period]))
})

test(async function test_041_schedule_is_browsed_to_earlier_days_weeks_and_months(context) {
  assert.deepEqual(await stepped(await supervising(context), fi.schedule.earlier), shown.earlier)
})

test(async function test_042_schedule_is_browsed_to_later_days_weeks_and_months(context) {
  assert.deepEqual(await stepped(await supervising(context), fi.schedule.later), shown.later)
})

test(async function test_043_schedule_of_a_day_has_a_column_for_each_city(context) {
  const client = await supervising(context)
  const columns = parts((await client.get(tomorrow)).body, 'th', 'class="place"').map(text)
  assert.deepEqual(columns, [second, first].map((customer) => cityOf(customer.address)))
})

test(async function test_044_schedule_of_a_week_has_a_column_for_each_day(context) {
  const client = await supervising(context)
  const [head] = parts((await client.get('/week')).body, 'thead', '')
  const monday = addDays(today, 1 - weekdayOf(today))
  const week = Array.from({ length: daysPerWeek }, (_, index) => pathOf(addDays(monday, index)))
  assert.deepEqual([...head.matchAll(dayLink)].map(([, path]) => path), week)
})

test(async function test_045_schedule_of_a_month_has_a_row_for_each_week(context) {
  const client = await supervising(context)
  const weeks = links((await client.get('/month')).body).filter((link) => link.route.startsWith('/week/'))
  assert.deepEqual(weeks.map((link) => link.label), shown.weeks)
})

test(async function test_046_shift_on_the_schedule_shows_the_address_of_its_customer(context) {
  const client = await supervising(context)
  const street = first.address.slice(0, first.address.lastIndexOf(' '))
  assert.ok(upcoming((await client.get(tomorrow)).body).some((chip) => chip.includes(street)))
})

test(async function test_047_shift_on_the_schedule_shows_the_city_of_its_customer(context) {
  const client = await supervising(context)
  assert.ok(cells((await client.get('/week')).body, 'city').includes(cityOf(first.address)))
})

test(async function test_048_schedule_marks_the_shift_that_is_ongoing(context) {
  const client = await supervising(context)
  const { page } = await follow(client, third.name)
  await client.post(actions(page.body, addingShift)[0], dated(inputs.ongoing))
  assert.equal(parts((await client.get('/')).body, 'div', 'class="chip\\songoing').length, 1)
})

test(async function test_049_period_shown_is_named_above_the_schedule(context) {
  const client = await supervising(context)
  assert.deepEqual(named((await client.get('/week')).body), [shown.period])
})

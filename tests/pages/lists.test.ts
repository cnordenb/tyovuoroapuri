import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { fixture, linkTo, named, rows, supervising } from '../support/harness.ts'

const [first, second] = fixture.customers
const [aino, bertil, cecilia] = fixture.cleaners
const [city] = bertil.cities
const customers = { route: '/customers', table: 'overview', people: fixture.customers }
const cleaners = { route: '/cleaners', table: 'cleaners', people: fixture.cleaners }

type List = typeof customers | typeof cleaners

async function listed(context: TestContext, list: List, query: Record<string, string>): Promise<string[]> {
  const client = await supervising(context)
  const page = await client.get([list.route, new URLSearchParams(query)].join('?'))
  return named(rows(page.body, list.table), list.people)
}

async function sortedBy(context: TestContext, list: List, heading: string): Promise<string[]> {
  const client = await supervising(context)
  const page = await client.get(linkTo((await client.get(list.route)).body, heading))
  return named(rows(page.body, list.table), list.people)
}

function firstWord(name: string): string {
  return name.split(' ')[0]
}

test(async function test_120_supervisor_searches_the_overview_of_customers(context) {
  assert.deepEqual(await listed(context, customers, { search: firstWord(first.name) }), [first.name])
})

test(async function test_121_supervisor_searches_the_list_of_cleaners(context) {
  assert.deepEqual(await listed(context, cleaners, { search: firstWord(bertil.name) }), [bertil.name])
})

test(async function test_122_supervisor_sorts_the_overview_by_a_column_heading(context) {
  const names = fixture.customers.map((customer) => customer.name)
  assert.deepEqual(await sortedBy(context, customers, fi.sort.name), names.sort())
})

test(async function test_123_supervisor_sorts_the_cleaners_by_a_column_heading(context) {
  assert.deepEqual(await sortedBy(context, cleaners, fi.sort.city), [bertil.name, aino.name, cecilia.name])
})

test(async function test_124_supervisor_narrows_the_overview_to_one_city(context) {
  assert.deepEqual(await listed(context, customers, { city }), [second.name])
})

test(async function test_125_supervisor_narrows_the_cleaners_to_one_city(context) {
  assert.deepEqual(await listed(context, cleaners, { city }), [aino.name, bertil.name])
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { cells, config, fixture, links, linkTo, named, parts, rows, setup } from '../support/harness.ts'
import { supervising, text } from '../support/harness.ts'
import type { Client } from '../support/harness.ts'

const [first, second] = fixture.customers
const [aino, bertil, cecilia] = fixture.cleaners
const [city] = bertil.cities
const customers = { route: '/customers', table: 'overview', people: fixture.customers }
const cleaners = { route: '/cleaners', table: 'cleaners', people: fixture.cleaners }

type List = typeof customers | typeof cleaners

const { paging } = setup
const second_page = { size: String(paging.first), page: '2' }

async function crowded(context: TestContext, statement: string): Promise<Client> {
  const client = await supervising(context)
  await client.ask(statement)
  return client
}

async function body(client: Client, list: List, query: Record<string, string> = {}): Promise<string> {
  return (await client.get([list.route, new URLSearchParams(query)].join('?'))).body
}

async function shown(client: Client, list: List, query: Record<string, string> = {}): Promise<string[]> {
  return rows(await body(client, list, query), list.table)
}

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

test(async function test_126_list_shows_fifty_rows_at_first(context) {
  const client = await crowded(context, paging.customers)
  assert.equal((await shown(client, customers)).length, config.pageSize)
})

test(async function test_127_list_shows_the_number_of_rows_chosen(context) {
  const client = await crowded(context, paging.customers)
  assert.equal((await shown(client, customers, { size: String(paging.first) })).length, paging.first)
})

test(async function test_128_next_page_shows_the_rows_that_follow(context) {
  const client = await crowded(context, paging.customers)
  const all = await shown(client, customers, { size: String(paging.most) })
  assert.deepEqual(await shown(client, customers, second_page), all.slice(paging.first, 2 * paging.first))
})

test(async function test_129_previous_page_leads_back_to_the_page_before(context) {
  const client = await crowded(context, paging.customers)
  const back = linkTo(await body(client, customers, second_page), fi.list.previous)
  const first_page = await shown(client, customers, { size: String(paging.first) })
  assert.deepEqual(rows((await client.get(back)).body, customers.table), first_page)
})

test(async function test_130_last_page_offers_only_the_page_before(context) {
  const client = await crowded(context, paging.customers)
  const last = await body(client, customers, { size: String(paging.first), page: String(paging.pages) })
  const [pager = ''] = parts(last, 'nav', 'class="pager"')
  assert.deepEqual(links(pager).map((link) => link.label), [fi.list.previous])
})

test(async function test_131_page_tells_its_number_and_how_many_pages_there_are(context) {
  const client = await crowded(context, paging.customers)
  const place = [fi.list.page, 2, '/', paging.pages].join(' ')
  assert.deepEqual(cells(await body(client, customers, second_page), 'place'), [place])
})

test(async function test_132_search_looks_through_every_page(context) {
  const client = await crowded(context, paging.customers)
  const found = await shown(client, customers, { search: paging.last })
  assert.deepEqual(found.map((row) => row.startsWith(paging.last)), [true])
})

test(async function test_133_list_of_cleaners_is_shown_a_page_at_a_time(context) {
  const client = await crowded(context, paging.cleaners)
  assert.equal((await shown(client, cleaners, { size: String(paging.first) })).length, paging.first)
})

test(async function test_134_choice_of_rows_offers_10_50_and_100(context) {
  const client = await supervising(context)
  const [choice = ''] = parts(await body(client, customers), 'select', 'name="size"')
  assert.deepEqual(parts(choice, 'option', 'value').map(text), paging.sizes)
})

test(async function test_135_sorting_keeps_the_number_of_rows_chosen(context) {
  const client = await crowded(context, paging.customers)
  const heading = linkTo(await body(client, customers, { size: String(paging.first) }), fi.sort.name)
  assert.equal(rows((await client.get(heading)).body, customers.table).length, paging.first)
})

test(async function test_136_first_page_offers_only_the_next_page(context) {
  const client = await crowded(context, paging.customers)
  const [pager = ''] = parts(await body(client, customers), 'nav', 'class="pager"')
  assert.deepEqual(links(pager).map((link) => link.label), [fi.list.next])
})

test(async function test_137_list_that_fits_on_one_page_has_no_pager(context) {
  const client = await supervising(context)
  assert.deepEqual(parts(await body(client, customers), 'nav', 'class="pager"'), [])
})

test(async function test_138_menu_shows_the_number_of_rows_chosen(context) {
  const client = await crowded(context, paging.customers)
  const [choice = ''] = parts(await body(client, customers, { size: String(paging.most) }), 'select', 'name="size"')
  assert.deepEqual(parts(choice, 'option', 'selected').map(text), [String(paging.most)])
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays, pathOf, showDate, weekdayOf } from '../../src/domain/dates.ts'
import { cityOf } from '../../src/domain/listing.ts'
import { status } from '../../src/web.ts'
import { actions, cells, config, fixture, follow, forms, linkTo, named, optionOf } from '../support/harness.ts'
import { parts, rows, seatRoute, setup, signIn, signedIn, span, supervising, supervisor } from '../support/harness.ts'
import { text, today, upcoming } from '../support/harness.ts'
import type { Client, Page } from '../support/harness.ts'

const [first, second, third] = fixture.customers
const [aino, bertil, cecilia] = fixture.cleaners
const { inputs, shown } = setup
const [absence] = cecilia.absences
const absentDays = absence.to_in_days - absence.from_in_days + 1
const tomorrow = addDays(today, 1)
const removingCleaner = 'cleaners/\\d+/remove'
const cleanerPage = /^\/cleaners\/\d+$/
const offCell = /<td class="off">/g
const cityBox = /name="city" value="([^"]*)"/g
const choice = /<option value="([^"]*)"/g
const sortKept = /name="sort" value="name"/
const weekdays = Object.values(fi.weekday).map(String)
const cities = [...new Set(fixture.cleaners.flatMap((cleaner) => cleaner.cities))].sort()
const changing = /edit$/
const removing = 'remove'
const cityPattern = new RegExp(config.cityPattern)
const homes = [...new Set(fixture.customers.map((customer) => cityOf(customer.address, cityPattern)))].sort()
const dayOf = (date: string): string => [weekdays[weekdayOf(date) - 1], showDate(date, config.dateFormat)].join(' ')

async function pageOf(context: TestContext, name: string, ...labels: string[]): Promise<Page> {
  return (await follow(await supervising(context), fi.nav.cleaners, name, ...labels)).page
}

async function removed(client: Client): Promise<Page> {
  const { page } = await follow(client, fi.nav.cleaners, aino.name, fi.cleaner.change)
  return client.post(actions(page.body, removingCleaner)[0])
}

async function added(client: Client, fields: Record<string, string> = inputs.cleaner): Promise<Page> {
  return client.post((await follow(client, fi.nav.cleaners, fi.cleaner.add)).route, fields)
}

async function absent(client: Client, from: number, to: number): Promise<Page> {
  const { route } = await follow(client, fi.nav.cleaners, aino.name, fi.absence.add)
  return client.post(route, { from_date: addDays(today, from), to_date: addDays(today, to) })
}

async function overview(context: TestContext, query: Record<string, string> = {}): Promise<Page> {
  const client = await supervising(context)
  return client.get(['/customers', new URLSearchParams(query)].join('?'))
}

async function withNewcomer(context: TestContext, query: Record<string, string> = {}): Promise<string[]> {
  const client = await supervising(context)
  await client.post((await follow(client, fi.customer.add)).route, inputs.customer)
  return rows((await client.get(['/customers', new URLSearchParams(query)].join('?'))).body, 'overview')
}

async function mine(client: Client): Promise<string[]> {
  return rows((await client.get('/myshifts')).body, 'myshifts')
}

test(async function test_149_cleaner_page_shows_cities_phone_email_and_username(context) {
  const { body } = await pageOf(context, bertil.name)
  assert.deepEqual(parts(body, 'dd', ''), [bertil.cities.join(), bertil.phone, bertil.email, bertil.username])
})

test(async function test_150_cleaner_page_lists_only_the_absences_that_have_not_ended(context) {
  const client = await supervising(context)
  client.later()
  await signIn(client, supervisor)
  const { page } = await follow(client, fi.nav.cleaners, cecilia.name)
  assert.equal(rows(page.body, 'absences').length, 0)
})

test(async function test_151_week_of_a_cleaner_page_is_browsed_to_another_week(context) {
  const { body } = await pageOf(context, aino.name, fi.schedule.later)
  assert.deepEqual(parts(body, 'p', 'class="period').map(text), [shown.later[1]])
})

test(async function test_152_days_of_an_absence_are_marked_in_the_week_of_a_cleaner_page(context) {
  const { body } = await pageOf(context, cecilia.name)
  assert.equal(parts(body, 'th', 'class="off"').length, absentDays)
})

test(async function test_153_no_shift_is_marked_unassigned_on_a_cleaner_page(context) {
  const { body } = await pageOf(context, bertil.name)
  assert.deepEqual([upcoming(body).length, cells(body, 'mark').length], [1, 0])
})

test(async function test_154_calendar_is_browsed_to_another_month(context) {
  const { body } = await pageOf(context, aino.name, fi.absence.add, fi.schedule.later)
  assert.deepEqual(parts(body, 'p', 'class="period').map(text), [shown.later[2]])
})

test(async function test_155_days_of_an_absence_are_marked_on_the_calendar(context) {
  const { body } = await pageOf(context, cecilia.name, fi.absence.add)
  assert.equal(body.match(offCell)?.length, absentDays)
})

test(async function test_156_day_of_an_absence_is_not_offered_for_a_new_absence(context) {
  const { body } = await pageOf(context, cecilia.name, fi.absence.add)
  const taken = addDays(today, absence.from_in_days)
  assert.equal(forms(body).filter(({ fields }) => fields.from_date === taken).length, 0)
})

test(async function test_157_calendar_shows_the_month_of_an_absence_after_it_is_added(context) {
  const page = await absent(await supervising(context), inputs.far.in_days, inputs.far.in_days)
  assert.ok(page.location.endsWith(['', 'month', pathOf(addDays(today, inputs.far.in_days))].join('/')))
})

test(async function test_158_adding_an_absence_frees_the_shifts_of_the_cleaner_on_its_days(context) {
  const client = await supervising(context)
  await absent(client, 1, 1)
  assert.deepEqual(cells((await follow(client, first.name)).page.body, 'assigned'), ['', ''])
})

test(async function test_159_absence_is_not_saved_with_a_last_day_before_its_first(context) {
  assert.equal((await absent(await supervising(context), 2, 1)).status, status.invalid)
})

test(async function test_160_cities_offered_for_a_cleaner_are_the_cities_of_the_customers(context) {
  const client = await supervising(context)
  const { page } = await follow(client, fi.nav.cleaners, fi.cleaner.add)
  assert.deepEqual([...page.body.matchAll(cityBox)].map(([, city]) => city), homes)
})

test(async function test_161_cleaner_is_not_saved_with_a_username_that_is_taken(context) {
  const page = await added(await supervising(context), { ...inputs.cleaner, username: aino.username })
  assert.ok(page.body.includes(fi.error.taken))
})

test(async function test_162_cleaner_added_by_the_supervisor_signs_in(context) {
  const client = await supervising(context)
  await added(client)
  await client.post('/signout')
  assert.equal((await client.post('/signin', inputs.cleaner)).location, '/')
})

test(async function test_163_empty_password_keeps_the_password_of_a_cleaner(context) {
  const client = await supervising(context)
  const form = await follow(client, fi.nav.cleaners, aino.name, fi.cleaner.change)
  await client.post(form.route, { ...inputs.cleaner, password: '' })
  await client.post('/signout')
  const page = await client.post('/signin', { username: inputs.cleaner.username, password: aino.password })
  assert.equal(page.location, '/')
})

test(async function test_164_removing_a_cleaner_frees_the_shifts_of_the_cleaner(context) {
  const client = await supervising(context)
  await removed(client)
  assert.deepEqual(cells((await follow(client, first.name)).page.body, 'assigned'), ['', ''])
})

test(async function test_165_removing_a_cleaner_removes_the_account_of_the_cleaner(context) {
  const client = await supervising(context)
  await removed(client)
  await client.post('/signout')
  const { username, password } = aino
  assert.equal((await client.post('/signin', { username, password })).status, status.invalid)
})

test(async function test_166_cleaners_page_is_shown_after_removing_a_cleaner(context) {
  assert.equal((await removed(await supervising(context))).location, '/cleaners')
})

test(async function test_167_page_of_a_new_cleaner_is_shown_after_adding_the_cleaner(context) {
  assert.match((await added(await supervising(context))).location, cleanerPage)
})

test(async function test_168_row_of_a_cleaner_shows_cities_phone_email_and_username(context) {
  const client = await supervising(context)
  const list = rows((await client.get('/cleaners')).body, 'cleaners')
  const { name, cities: served, phone, email, username } = bertil
  assert.ok(list.includes([name, ...served, phone, email, username].join(' ')))
})

test(async function test_169_cleaners_are_listed_by_name_until_a_heading_is_chosen(context) {
  const client = await supervising(context)
  const list = named(rows((await client.get('/cleaners')).body, 'cleaners'), fixture.cleaners)
  assert.deepEqual(list, fixture.cleaners.map((cleaner) => cleaner.name).sort())
})

test(async function test_170_overview_row_shows_the_address_of_the_customer(context) {
  const list = rows((await overview(context)).body, 'overview')
  assert.ok(list.find((row) => row.startsWith(first.name))?.includes(first.address))
})

test(async function test_171_overview_row_shows_the_day_of_the_next_shift_with_its_weekday(context) {
  const list = rows((await overview(context)).body, 'overview')
  assert.ok(list.find((row) => row.startsWith(first.name))?.includes(dayOf(tomorrow)))
})

test(async function test_172_customer_without_an_upcoming_shift_says_so_in_the_overview(context) {
  const list = await withNewcomer(context)
  assert.ok(list.find((row) => row.startsWith(inputs.customer.name))?.includes(fi.overview.none))
})

test(async function test_173_customer_without_an_upcoming_shift_has_the_status_unassigned(context) {
  const list = await withNewcomer(context)
  assert.ok(list.find((row) => row.startsWith(inputs.customer.name))?.endsWith(fi.status.unassigned))
})

test(async function test_174_overview_is_ordered_by_the_next_shift_within_one_status(context) {
  const list = named(rows((await overview(context)).body, 'overview'), fixture.customers)
  assert.deepEqual(list, [second.name, third.name, first.name])
})

test(async function test_175_choosing_the_sorted_heading_turns_the_order(context) {
  const [rising, falling] = config.sortOrders
  const { body } = await overview(context, { sort: 'name', order: rising })
  assert.equal(new URLSearchParams(linkTo(body, fi.sort.name).split('?')[1]).get('order'), falling)
})

test(async function test_176_sorted_heading_shows_the_direction_of_the_sort(context) {
  const [rising] = config.sortOrders
  const { body } = await overview(context, { sort: 'name', order: rising })
  assert.equal(parts(body, 'th', 'aria-sort="' + rising + '"').length, 1)
})

test(async function test_177_list_keeps_its_search_when_it_is_sorted(context) {
  const { body } = await overview(context, { search: first.name })
  assert.equal(new URLSearchParams(linkTo(body, fi.sort.name).split('?')[1]).get('search'), first.name)
})

test(async function test_178_list_keeps_its_sort_when_it_is_searched(context) {
  const { body } = await overview(context, { sort: 'name' })
  assert.match(parts(body, 'form', 'class="finder"')[0], sortKept)
})

test(async function test_179_search_of_several_words_keeps_the_rows_that_hold_every_word(context) {
  const words = [second.address.split(' ').at(-1), second.name.split(' ')[0]].join(' ')
  const list = rows((await overview(context, { search: words })).body, 'overview')
  assert.deepEqual(named(list, fixture.customers), [second.name])
})

test(async function test_180_search_does_not_tell_capital_letters_from_small(context) {
  const list = rows((await overview(context, { search: first.name.toUpperCase() })).body, 'overview')
  assert.deepEqual(named(list, fixture.customers), [first.name])
})

test(async function test_181_search_of_the_cleaners_looks_in_the_phone(context) {
  const client = await supervising(context)
  const page = await client.get(['/cleaners', new URLSearchParams({ search: bertil.phone })].join('?'))
  assert.deepEqual(named(rows(page.body, 'cleaners'), fixture.cleaners), [bertil.name])
})

test(async function test_182_list_with_no_row_left_says_that_nothing_was_found(context) {
  assert.ok((await overview(context, { search: inputs.unknown })).body.includes(fi.list.none))
})

test(async function test_183_choice_of_location_offers_all_and_every_city_of_its_list(context) {
  const [finder] = parts((await overview(context)).body, 'form', 'class="finder"')
  assert.deepEqual([...finder.matchAll(choice)].map(([, city]) => city), ['', ...cities])
})

test(async function test_184_row_without_a_value_comes_last_in_both_directions(context) {
  const last: (string | undefined)[] = []
  for (const order of config.sortOrders) {
    last.push((await withNewcomer(context, { sort: 'next_shift', order })).at(-1)?.split(' ')[0])
  }
  assert.deepEqual(last, config.sortOrders.map(() => inputs.customer.name.split(' ')[0]))
})

test(async function test_185_list_of_own_shifts_holds_only_upcoming_shifts(context) {
  const client = await signedIn(context, aino)
  client.later()
  await signIn(client, aino)
  assert.equal((await mine(client)).length, 0)
})

test(async function test_186_row_of_own_shifts_shows_day_time_customer_and_address(context) {
  const client = await signedIn(context, aino)
  const [, shift] = first.shifts
  assert.deepEqual(await mine(client), [[dayOf(tomorrow), span(shift), first.name, first.address].join(' ')])
})

test(async function test_187_list_of_own_shifts_is_ordered_by_time(context) {
  const client = await supervising(context)
  const { page } = await follow(client, third.name)
  await client.post(seatRoute(page.body), { cleaner: optionOf(page.body, aino.name) })
  await client.post('/signout')
  await signIn(client, aino)
  const customers = (await mine(client)).map((row) => fixture.customers.find((customer) => row.includes(customer.name)))
  assert.deepEqual(customers, [first, third])
})

test(async function test_188_calendar_has_a_link_back_to_the_cleaner_page(context) {
  const client = await supervising(context)
  const { route, page } = await follow(client, fi.nav.cleaners, aino.name)
  const calendar = await client.get(linkTo(page.body, fi.absence.add))
  assert.equal(linkTo(calendar.body, fi.absence.back), route)
})

test(async function test_189_calendar_says_how_an_absence_is_added(context) {
  const { page } = await follow(await supervising(context), fi.nav.cleaners, aino.name, fi.absence.add)
  assert.ok(text(page.body).includes(fi.absence.hint))
})

test(async function test_190_button_that_removes_a_cleaner_stands_on_the_page_that_changes_the_cleaner(context) {
  const { route, page } = await follow(await supervising(context), fi.nav.cleaners, aino.name, fi.cleaner.change)
  assert.deepEqual(actions(page.body, removing), [route.replace(changing, removing)])
})

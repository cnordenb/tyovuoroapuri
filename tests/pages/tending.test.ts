import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays, addWeeks, pathOf, showDate } from '../../src/domain/dates.ts'
import { status } from '../../src/web.ts'
import { actions, befriend, cells, config, dated, fixture, follow, linkTo, marked } from '../support/harness.ts'
import { optionOf, parts, recurring, recurringOn, seatRoute, setup, span } from '../support/harness.ts'
import { supervising, text, today, upcoming, weekAfter } from '../support/harness.ts'
import type { Client, Page } from '../support/harness.ts'

const [first, second, third] = fixture.customers
const [aino, , cecilia] = fixture.cleaners
const { inputs, shown } = setup
const shifts = fixture.customers.flatMap((customer) => customer.shifts)
const addingShift = '/shifts'
const assigning = '/assign'
const changingShift = 'shifts/\\d+/edit'
const changingRule = 'recurrences/\\d+/edit'
const removingRule = 'recurrences/\\d+/remove'
const removingRegular = 'regulars/\\d+/remove'
const removingCustomer = 'customers/\\d+/remove'
const shiftPopup = 'id="shift-\\d+"'
const regularForm = 'action="[^"]*/regulars"'
const customerPage = /^\/customers\/\d+$/
const listed = /<li class="(\w+)"/g
const repeating = /name="repeat"/g
const opener = 'commandfor'
const remover = '/remove"'
const regularList = 'id="regulars"'
const typed = (value: string): string => ['value="', value, '"'].join('')

async function sent(client: Client, name: string, action: string, fields: Record<string, string>): Promise<Page> {
  const { page } = await follow(client, name)
  return client.post(actions(page.body, action)[0], fields)
}

async function ruled(client: Client, action: string, fields?: Record<string, string>): Promise<Page> {
  await recurring(client)
  const { page } = await follow(client, first.name)
  return client.post(actions(page.body, action)[0], fields)
}

async function removed(client: Client): Promise<Page> {
  const { page } = await follow(client, first.name, fi.customer.change)
  return client.post(actions(page.body, removingCustomer)[0])
}

test(async function test_204_customer_page_shows_address_contact_and_customer_since(context) {
  const { page } = await follow(await supervising(context), first.name)
  const since = showDate(first.customer_since, config.dateFormat)
  assert.deepEqual(parts(page.body, 'dd', ''), [first.address, first.contact, since])
})

test(async function test_205_week_of_a_customer_page_is_browsed_to_another_week(context) {
  const { page } = await follow(await supervising(context), first.name, fi.schedule.later)
  assert.deepEqual(parts(page.body, 'p', 'class="period').map(text), [shown.later[1]])
})

test(async function test_206_customer_page_shows_the_week_of_a_shift_after_it_is_added(context) {
  const page = await sent(await supervising(context), third.name, addingShift, dated(inputs.far))
  assert.ok(page.location.endsWith(['', 'week', pathOf(addDays(today, inputs.far.in_days))].join('/')))
})

test(async function test_207_customer_page_marks_the_unassigned_shifts(context) {
  const { page } = await follow(await supervising(context), third.name)
  assert.deepEqual(cells(page.body, 'mark'), [fi.status.unassigned])
})

test(async function test_208_ended_shift_on_a_customer_page_has_no_button_that_opens_a_popup(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.deepEqual(marked(page.body, 'div', 'ended').map((chip) => chip.includes(opener)), [false])
})

test(async function test_209_customer_page_shows_a_legend_that_names_each_kind(context) {
  const { page } = await follow(await supervising(context), first.name)
  const [legend] = parts(page.body, 'ul', 'class="legend"')
  assert.deepEqual([...legend.matchAll(listed)].map(([, mark]) => mark).slice(0, 2), ['recurring', 'oneoff'])
})

test(async function test_210_unassigned_upcoming_shift_has_a_button_that_assigns(context) {
  const { page } = await follow(await supervising(context), third.name)
  assert.equal(marked(page.body, 'button', 'assign').length, third.shifts.length)
})

test(async function test_211_customer_page_says_how_a_shift_is_added(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.ok(page.body.includes(fi.shift.hint))
})

test(async function test_212_customer_page_says_when_there_are_no_regular_cleaners(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.ok(page.body.includes(fi.regular.none))
})

test(async function test_213_supervisor_adds_a_regular_cleaner_to_a_customer(context) {
  const client = await supervising(context)
  const route = await befriend(client, third.name, aino.name)
  const [list] = parts((await client.get(route)).body, 'ul', 'id="regulars"')
  assert.deepEqual(parts(list, 'a', ''), [aino.name])
})

test(async function test_214_supervisor_removes_a_regular_cleaner_from_a_customer(context) {
  const client = await supervising(context)
  const route = await befriend(client, third.name, aino.name)
  await client.post(actions((await client.get(route)).body, removingRegular)[0])
  assert.ok((await client.get(route)).body.includes(fi.regular.none))
})

test(async function test_215_only_cleaners_of_the_city_are_offered_as_regular_cleaners(context) {
  const { page } = await follow(await supervising(context), third.name)
  const [form] = parts(page.body, 'form', regularForm)
  assert.deepEqual(parts(form, 'option', ''), [aino.name, cecilia.name])
})

test(async function test_216_new_one_off_shift_is_assigned_the_regular_cleaners(context) {
  const client = await supervising(context)
  const route = await befriend(client, third.name, aino.name)
  await client.post(route + addingShift, dated(inputs.shift))
  assert.ok(cells((await client.get(route)).body, 'assigned').includes(aino.name))
})

test(async function test_217_shift_made_by_a_recurring_shift_is_assigned_the_regular_cleaners(context) {
  const client = await supervising(context)
  await befriend(client, first.name, cecilia.name)
  await recurring(client)
  assert.deepEqual(cells(await weekAfter(client, first.name, 1), 'assigned'), [cecilia.name])
})

test(async function test_218_new_shift_is_assigned_no_more_regular_cleaners_than_it_needs(context) {
  const client = await supervising(context)
  await befriend(client, third.name, aino.name)
  const route = await befriend(client, third.name, cecilia.name)
  await client.post(route + addingShift, dated(inputs.far))
  assert.deepEqual(cells(await weekAfter(client, third.name, 2), 'assigned'), [aino.name])
})

test(async function test_219_customer_page_says_when_there_are_no_recurring_shifts(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.ok(page.body.includes(fi.recurrence.none))
})

test(async function test_220_popup_of_a_one_off_shift_has_a_tick_box_for_weekly(context) {
  const { page } = await follow(await supervising(context), third.name)
  assert.equal(page.body.match(repeating)?.length, third.shifts.length)
})

test(async function test_221_changing_a_recurring_shift_changes_its_shifts_that_have_not_begun(context) {
  const client = await supervising(context)
  await ruled(client, changingRule, inputs.rule)
  assert.ok(upcoming(await weekAfter(client, first.name, 1))[0].includes(span(inputs.rule)))
})

test(async function test_222_earlier_last_day_removes_the_later_shifts_of_a_recurring_shift(context) {
  const client = await supervising(context)
  await ruled(client, changingRule, { ...inputs.rule, until_date: addWeeks(today, 1) })
  assert.equal(recurringOn(await weekAfter(client, first.name, 2)), 0)
})

test(async function test_223_removing_a_recurring_shift_removes_the_shifts_it_made(context) {
  const client = await supervising(context)
  await ruled(client, removingRule)
  assert.equal(recurringOn(await weekAfter(client, first.name, 1)), 0)
})

test(async function test_224_removing_a_customer_removes_the_shifts_of_the_customer(context) {
  const client = await supervising(context)
  await removed(client)
  const left = shifts.length - first.shifts.length
  assert.equal(marked((await client.get('/week')).body, 'div', 'chip').length, left)
})

test(async function test_225_customers_page_is_shown_after_removing_a_customer(context) {
  assert.equal((await removed(await supervising(context))).location, '/customers')
})

test(async function test_226_page_of_a_new_customer_is_shown_after_adding_it(context) {
  const client = await supervising(context)
  const page = await client.post((await follow(client, fi.customer.add)).route, inputs.customer)
  assert.match(page.location, customerPage)
})

test(async function test_227_popup_of_a_shift_shows_each_assigned_cleaner_in_a_seat(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.deepEqual(cells(page.body, 'holder'), [aino.name])
})

test(async function test_228_popup_of_a_shift_shows_a_vacant_seat_for_each_cleaner_it_lacks(context) {
  const { page } = await follow(await supervising(context), third.name)
  assert.equal(marked(page.body, 'form', 'vacant').length, third.shifts[0].cleaners_needed)
})

test(async function test_229_popup_of_a_shift_says_when_no_cleaner_is_free(context) {
  const { page } = await follow(await supervising(context), second.name)
  assert.ok(page.body.includes(fi.assign.none))
})

test(async function test_230_button_that_removes_a_shift_stands_in_its_popup(context) {
  const { page } = await follow(await supervising(context), third.name)
  assert.deepEqual(parts(page.body, 'dialog', shiftPopup).map((popup) => popup.includes(remover)), [true])
})

test(async function test_231_shift_is_not_saved_with_an_end_before_its_start(context) {
  const page = await sent(await supervising(context), third.name, changingShift, dated(inputs.backwards))
  assert.equal(page.status, status.invalid)
})

test(async function test_232_recurring_shift_is_not_saved_with_an_end_before_its_start(context) {
  const { start_time, end_time } = inputs.backwards
  const page = await ruled(await supervising(context), changingRule, { ...inputs.rule, start_time, end_time })
  assert.equal(page.status, status.invalid)
})

test(async function test_233_shift_is_not_saved_as_needing_no_cleaner(context) {
  const page = await sent(await supervising(context), third.name, changingShift, dated(inputs.nobody))
  assert.equal(page.status, status.invalid)
})

test(async function test_234_customer_is_not_saved_without_its_details(context) {
  const client = await supervising(context)
  const page = await client.post((await follow(client, fi.customer.add)).route)
  assert.equal(page.status, status.invalid)
})

test(async function test_235_refused_form_keeps_what_was_typed(context) {
  const client = await supervising(context)
  const page = await client.post((await follow(client, fi.customer.add)).route, { name: inputs.customer.name })
  assert.ok(page.body.includes(typed(inputs.customer.name)))
})

test(async function test_236_refused_assignment_says_why(context) {
  const client = await supervising(context)
  const cleaner = optionOf((await follow(client, third.name)).page.body, aino.name)
  const page = await client.post(seatRoute((await follow(client, second.name)).page.body), { cleaner })
  assert.ok(page.body.includes(fi.refused.overlap))
})

test(async function test_237_refused_assignment_offers_a_link_back_to_the_customer_page(context) {
  const client = await supervising(context)
  const cleaner = optionOf((await follow(client, third.name)).page.body, aino.name)
  const home = await follow(client, second.name)
  const page = await client.post(seatRoute(home.page.body), { cleaner })
  assert.equal(linkTo(page.body, fi.notice.back), home.route)
})

test(async function test_238_changing_the_time_of_a_shift_frees_the_cleaners_it_blocks(context) {
  const client = await supervising(context)
  const { route, page } = await follow(client, third.name)
  await client.post(actions(page.body, assigning)[0], { cleaner: optionOf(page.body, aino.name) })
  await client.post(actions(page.body, changingShift)[0], dated(inputs.clash))
  assert.deepEqual(cells((await client.get(route)).body, 'assigned'), [''])
})

test(async function test_239_regular_cleaner_on_a_customer_page_leads_to_the_cleaner_page(context) {
  const client = await supervising(context)
  const page = await client.get(await befriend(client, third.name, aino.name))
  const { route } = await follow(client, fi.nav.cleaners, aino.name)
  assert.equal(linkTo(parts(page.body, 'ul', regularList).join(), aino.name), route)
})

test(async function test_240_question_before_removing_is_answered_with_a_yes_and_a_no_button(context) {
  const { page } = await follow(await supervising(context), first.name, fi.customer.change)
  const [yes, no] = marked(page.body, 'dialog', 'sure').flatMap((question) => parts(question, 'button', '')).map(text)
  assert.deepEqual([yes, no], [fi.confirm.yes, fi.confirm.no])
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays, addWeeks, showDate, weekdayOf } from '../../src/domain/dates.ts'
import { actions, cells, config, fixture, follow, parts, press, recurring, recurringOn } from '../support/harness.ts'
import { rows, setup, span, supervising, text, today, upcoming, weekAfter } from '../support/harness.ts'
import type { Client } from '../support/harness.ts'

const [first, second, third] = fixture.customers
const [aino] = fixture.cleaners
const { inputs, shown } = setup
const dayLink = /\/day\/[\d/]+"/g
const shiftPopup = 'id="shift-\\d+"'
const changingRule = 'recurrences/\\d+/edit'
const removingRule = 'recurrences/\\d+/remove'
const popup = /<dialog\b/g
const shut = /class="shut"/g
const alert = 'role="alert"'
const formEnd = '</form>'
const changing = /edit$/
const removing = 'remove'
const noting = 'notes'
const notesPopup = 'id="notes"'
const slot = { date: addDays(today, inputs.slot.in_days), start_time: inputs.slot.start_time }
const weekdays = Object.values(fi.weekdays)

async function slotPressed(client: Client, name: string): Promise<string> {
  const { route, page } = await follow(client, name)
  await press(client, page.body, slot)
  return (await client.get(route)).body
}

async function rules(client: Client): Promise<{ body: string; list: string[] }> {
  const { body } = (await follow(client, first.name)).page
  return { body, list: rows(body, 'recurrences') }
}

test(async function test_128_heading_of_a_customer_page_says_customer(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.deepEqual(parts(page.body, 'h1', '').map(text), [[fi.title.customer, first.name].join(': ')])
})

test(async function test_129_customer_page_shows_the_days_of_a_week(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.equal(parts(page.body, 'thead', '')[0].match(dayLink)?.length, weekdays.length)
})

test(async function test_130_clicking_a_slot_adds_a_shift_of_that_hour(context) {
  const body = await slotPressed(await supervising(context), third.name)
  assert.ok(upcoming(body).some((chip) => chip.includes(span(inputs.slot))))
})

test(async function test_131_shift_added_by_a_slot_needs_one_cleaner(context) {
  const body = await slotPressed(await supervising(context), second.name)
  assert.deepEqual(cells(body, 'needed').sort(), ['1', ...second.shifts.map((shift) => String(shift.cleaners_needed))])
})

test(async function test_132_only_assignable_cleaners_are_offered_for_a_shift(context) {
  const { page } = await follow(await supervising(context), third.name)
  const [offer] = parts(page.body, 'dialog', shiftPopup)
  assert.deepEqual(parts(offer, 'option', '').map(text), [aino.name])
})

test(async function test_133_customer_page_has_a_row_for_each_recurring_shift(context) {
  const client = await supervising(context)
  await recurring(client)
  assert.equal((await rules(client)).list.length, 1)
})

test(async function test_134_row_of_a_recurring_shift_shows_weekday_time_and_end_date(context) {
  const client = await supervising(context)
  const until_date = addWeeks(today, inputs.untilWeeks)
  await recurring(client, { until_date })
  const row = [weekdays[weekdayOf(today) - 1], span(inputs.shift), showDate(until_date, config.dateFormat)]
  assert.ok((await rules(client)).list[0].startsWith(row.join(' ')))
})

test(async function test_135_supervisor_changes_a_recurring_shift(context) {
  const client = await supervising(context)
  await recurring(client)
  await client.post(actions((await rules(client)).body, changingRule)[0], inputs.rule)
  assert.ok((await rules(client)).list[0].includes(span(inputs.rule)))
})

test(async function test_136_supervisor_removes_a_recurring_shift(context) {
  const client = await supervising(context)
  await recurring(client)
  await client.post(actions((await rules(client)).body, removingRule)[0])
  assert.equal((await rules(client)).list.length, 0)
})

test(async function test_137_supervisor_saves_a_note_about_a_customer(context) {
  const client = await supervising(context)
  const { route } = await follow(client, first.name)
  await client.post(route + '/notes', { notes: inputs.note })
  assert.deepEqual(parts((await client.get(route)).body, 'p', 'class="note"'), [inputs.note])
})

test(async function test_138_customer_since_of_a_new_customer_is_the_day_it_is_added(context) {
  const client = await supervising(context)
  await client.post((await follow(client, fi.customer.add)).route, inputs.customer)
  const added = rows((await follow(client)).page.body, 'overview').find((row) => row.startsWith(inputs.customer.name))
  assert.ok(added?.includes(shown.date))
})

test(async function test_139_error_of_a_form_stands_below_its_fields_and_button(context) {
  const client = await supervising(context)
  const { body } = await client.post((await follow(client, fi.customer.add)).route)
  assert.ok(body.indexOf(alert) > body.lastIndexOf(formEnd))
})

test(async function test_140_every_popup_has_a_button_that_closes_it(context) {
  const { page } = await follow(await supervising(context), first.name)
  assert.equal(page.body.match(shut)?.length, page.body.match(popup)?.length)
})

test(async function test_141_weekly_recurring_shift_has_its_shifts_made_up_to_the_horizon(context) {
  const client = await supervising(context)
  await recurring(client)
  const near = recurringOn(await weekAfter(client, first.name, config.horizonWeeks - 1))
  const far = recurringOn(await weekAfter(client, first.name, config.horizonWeeks + 1))
  assert.deepEqual([near, far], [1, 0])
})

test(async function test_142_button_that_removes_a_customer_stands_on_the_page_that_changes_the_customer(context) {
  const { route, page } = await follow(await supervising(context), first.name, fi.customer.change)
  assert.deepEqual(actions(page.body, removing), [route.replace(changing, removing)])
})

test(async function test_143_note_is_added_and_changed_in_a_popup(context) {
  const { route, page } = await follow(await supervising(context), first.name)
  assert.deepEqual(actions(parts(page.body, 'dialog', notesPopup).join(), noting), [[route, noting].join('/')])
})

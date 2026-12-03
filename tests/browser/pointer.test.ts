import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays, showDate } from '../../src/domain/dates.ts'
import { browsing } from '../support/browser.ts'
import type { Tab } from '../support/browser.ts'
import { cells, config, fixture, follow, recurring, rows, setup, span, supervisor, today } from '../support/harness.ts'

const { marks, small, near } = setup.browser
const { inputs } = setup
const [first, , third] = fixture.customers
const [aino, , cecilia] = fixture.cleaners
const shifts = fixture.customers.flatMap((customer) => customer.shifts)
const [word] = first.name.split(' ')
const [city] = aino.cities
const slotDay = addDays(today, inputs.slot.in_days)
const absence = [inputs.absence.from_in_days, inputs.absence.to_in_days].map((days) => addDays(today, days))
const slotAt = (time: string): string => ['[data-lane="', slotDay, '"][aria-label$="', time, '"]'].join('')
const dayAt = (date: string): string => [['form:has([value="', date, '"])'].join(''), '.slot'].join(' ')

type Size = typeof small

async function onCustomer(context: TestContext, name: string, size?: Size): Promise<Tab> {
  const tab = await browsing(context, supervisor, size)
  await tab.go((await follow(tab.client, name)).route)
  return tab
}

async function onCleaner(context: TestContext, name: string, ...labels: string[]): Promise<Tab> {
  const tab = await browsing(context, supervisor)
  await tab.go((await follow(tab.client, fi.nav.cleaners, name, ...labels)).route)
  return tab
}

async function at(context: TestContext, route: string, size?: Size): Promise<Tab> {
  const tab = await browsing(context, supervisor, size)
  await tab.go(route)
  return tab
}

async function withNotes(context: TestContext): Promise<Tab> {
  const tab = await onCustomer(context, first.name)
  await tab.click(marks.notesButton)
  return tab
}

async function swapping(context: TestContext): Promise<Tab> {
  const tab = await onCustomer(context, first.name)
  await tab.click(marks.pencil)
  await tab.click(marks.swap)
  await tab.click(marks.swapOption)
  return tab
}

test(async function test_241_search_narrows_its_list_while_the_supervisor_types(context) {
  const tab = await at(context, '/customers')
  await tab.type(marks.search, word)
  assert.equal(await tab.until(1, 'count', marks.overviewRows), 1)
})

test(async function test_242_choice_of_location_narrows_its_list_without_a_new_page(context) {
  const tab = await at(context, '/customers')
  await tab.ask('choose', marks.city, city)
  assert.equal(await tab.until(1, 'count', marks.overviewRows), 1)
})

test(async function test_243_choice_of_rows_changes_its_list_without_a_new_page(context) {
  const tab = await browsing(context, supervisor)
  await tab.client.ask(setup.paging.customers)
  await tab.go('/customers')
  await tab.ask('choose', marks.size, String(setup.paging.first))
  assert.equal(await tab.until(setup.paging.first, 'count', marks.overviewRows), setup.paging.first)
})

test(async function test_244_address_of_the_page_follows_a_search(context) {
  const tab = await at(context, '/customers')
  await tab.type(marks.search, word)
  assert.equal(await tab.until(word, 'asked', 'search'), word)
})

test(async function test_245_one_off_and_recurring_shifts_have_different_colours(context) {
  const tab = await browsing(context, supervisor)
  await recurring(tab.client)
  await tab.go((await follow(tab.client, first.name)).route)
  const paint = 'backgroundColor'
  assert.notEqual(await tab.ask('style', marks.recurringChip, paint), await tab.ask('style', marks.oneoffChip, paint))
})

test(async function test_246_dragging_over_slots_adds_a_shift_from_the_first_to_the_last(context) {
  const tab = await onCustomer(context, third.name)
  const [start_time, , end_time] = inputs.crowd
  await tab.drag(slotAt(start_time), slotAt(end_time))
  const dragged = span({ start_time, end_time: setup.shown.dragged })
  assert.ok([await tab.ask('texts', marks.times)].flat().includes(dragged))
})

test(async function test_247_button_of_a_shift_opens_a_popup_for_changing_it(context) {
  const tab = await onCustomer(context, third.name)
  await tab.click(marks.pencil)
  assert.equal(await tab.ask('count', marks.shiftForm), 1)
})

test(async function test_248_dragging_over_days_adds_an_absence_from_the_first_to_the_last(context) {
  const tab = await onCleaner(context, aino.name, fi.absence.add)
  await tab.drag(dayAt(absence[0]), dayAt(absence[1]))
  const { page } = await follow(tab.client, fi.nav.cleaners, aino.name)
  const dates = absence.map((date) => showDate(date, config.dateFormat)).join(' ')
  assert.ok(rows(page.body, 'absences')[0].startsWith(dates))
})

test(async function test_249_nothing_is_removed_before_the_supervisor_confirms_it(context) {
  const tab = await onCleaner(context, cecilia.name)
  await tab.click(marks.removeAbsence)
  assert.equal(await tab.ask('count', marks.openSure), 1)
})

test(async function test_250_button_that_closes_a_popup_stands_at_its_top_right(context) {
  const tab = await withNotes(context)
  assert.ok(Number(await tab.ask('cornered', marks.notesShut, marks.notes)) <= near)
})

test(async function test_251_page_behind_an_open_popup_does_not_react(context) {
  const tab = await withNotes(context)
  assert.equal(await tab.ask('hit', marks.sideLink), 'dialog')
})

test(async function test_252_popup_closes_when_the_user_presses_escape(context) {
  const tab = await withNotes(context)
  await tab.press('Escape')
  assert.equal(await tab.ask('count', marks.openPopup), 0)
})

test(async function test_253_popup_closes_when_the_user_clicks_beside_it(context) {
  const tab = await withNotes(context)
  await tab.click(marks.sideLink)
  assert.equal(await tab.ask('count', marks.openPopup), 0)
})

test(async function test_254_cancel_button_closes_a_popup(context) {
  const tab = await withNotes(context)
  await tab.click(marks.notesCancel)
  assert.equal(await tab.ask('count', marks.openPopup), 0)
})

test(async function test_255_grid_whose_shifts_do_not_fit_the_window_is_folded(context) {
  const tab = await at(context, '/week', small)
  assert.equal(await tab.ask('count', marks.folded), 1)
})

test(async function test_256_row_of_the_present_hour_is_unfolded_when_the_page_opens(context) {
  const tab = await at(context, '/week', small)
  assert.deepEqual(await tab.ask('texts', marks.unfoldedHour), [setup.shown.hours[0]])
})

test(async function test_257_clicking_a_row_of_a_folded_grid_unfolds_only_that_row(context) {
  const tab = await at(context, '/week', small)
  await tab.click(marks.thirdRow)
  assert.deepEqual(await tab.ask('texts', marks.unfoldedHour), [setup.shown.hours[1]])
})

test(async function test_258_clicking_the_unfolded_row_folds_it_again(context) {
  const tab = await at(context, '/week', small)
  await tab.click(marks.nowRow)
  assert.equal(await tab.ask('count', marks.unfolded), 0)
})

test(async function test_259_grid_shows_every_shift_while_expand_all_is_ticked(context) {
  const tab = await at(context, '/week', small)
  await tab.click(marks.expand)
  assert.equal(await tab.ask('count', marks.chips), shifts.length)
})

test(async function test_260_lone_shift_is_drawn_as_a_block_over_its_hours(context) {
  const tab = await at(context, '/week')
  const [block, row] = [await tab.ask('height', marks.aloneChip), await tab.ask('height', marks.hourRow)]
  assert.ok(Number(block) > Number(row))
})

test(async function test_261_button_that_assigns_opens_the_list_of_free_cleaners(context) {
  const tab = await onCustomer(context, third.name)
  await tab.click(marks.assign)
  assert.equal(await tab.until(1, 'count', marks.vacantList), 1)
})

test(async function test_262_list_of_a_chooser_is_narrowed_while_the_supervisor_types(context) {
  const tab = await onCustomer(context, third.name)
  await tab.type(marks.regularSeek, cecilia.name.split(' ')[0])
  assert.deepEqual(await tab.ask('texts', marks.regularOptions), [cecilia.name])
})

test(async function test_263_picking_a_cleaner_in_a_vacant_seat_assigns_the_cleaner_at_once(context) {
  const tab = await onCustomer(context, third.name)
  await tab.click(marks.assign)
  await tab.until(1, 'count', marks.vacantList)
  await tab.follow(marks.vacantOption)
  assert.deepEqual(cells((await follow(tab.client, third.name)).page.body, 'assigned'), [aino.name])
})

test(async function test_264_swapping_a_cleaner_asks_first_and_names_both_cleaners(context) {
  const tab = await swapping(context)
  assert.deepEqual(await tab.ask('texts', marks.swapNames), [aino.name, cecilia.name])
})

test(async function test_265_button_fills_in_a_generated_password_with_a_letter_of_every_kind(context) {
  const tab = await at(context, '/cleaners/new')
  await tab.ask('unlucky')
  await tab.click(marks.generate)
  const made = String(await tab.ask('value', marks.password))
  assert.deepEqual(config.generatedSets.filter((set) => ![...made].some((letter) => set.includes(letter))), [])
})

test(async function test_266_generated_password_is_shown_as_readable_text(context) {
  const tab = await at(context, '/cleaners/new')
  await tab.click(marks.generate)
  assert.equal(await tab.ask('kind', marks.password), 'text')
})

test(async function test_267_stepper_raises_the_number_of_cleaners_a_shift_needs(context) {
  const tab = await onCustomer(context, third.name)
  await tab.click(marks.pencil)
  await tab.click(marks.more)
  assert.equal(await tab.ask('value', marks.needed), String(third.shifts[0].cleaners_needed + 1))
})

test(async function test_268_last_day_of_a_new_recurring_shift_shows_only_while_weekly_is_ticked(context) {
  const tab = await onCustomer(context, third.name)
  await tab.click(marks.pencil)
  const before = await tab.ask('style', marks.until, 'visibility')
  await tab.click(marks.repeat)
  assert.deepEqual([before, await tab.ask('style', marks.until, 'visibility')], ['hidden', 'visible'])
})

test(async function test_269_clicking_the_block_of_an_assigned_shift_opens_its_popup(context) {
  const tab = await onCustomer(context, first.name)
  await tab.click(marks.assignedBlock)
  assert.equal(await tab.ask('count', marks.openShift), 1)
})

test(async function test_270_answering_no_leaves_the_popup_of_the_shift_open(context) {
  const tab = await onCustomer(context, third.name)
  await tab.click(marks.pencil)
  await tab.click(marks.removeShift)
  await tab.click(marks.no)
  assert.deepEqual([await tab.ask('count', marks.openShift), await tab.ask('count', marks.openSure)], [1, 0])
})

test(async function test_271_expand_all_can_be_ticked_on_a_customer_page(context) {
  const tab = await onCustomer(context, first.name)
  await tab.click(marks.expand)
  assert.equal(await tab.ask('count', marks.ticked), 1)
})

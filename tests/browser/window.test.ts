import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { browsing } from '../support/browser.ts'
import type { Tab } from '../support/browser.ts'
import { config, fixture, follow, setup, supervisor } from '../support/harness.ts'

const { marks, small, low, wide, narrow, font, paints } = setup.browser
const headCell = 'th'
const paragraph = 'p'
const [customer] = fixture.customers
const [cleaner] = fixture.cleaners
const [, dark, light] = Object.keys(config.themes)
const busyDays = new Set(fixture.customers.flatMap((each) => each.shifts.map((shift) => shift.in_days))).size

type Size = typeof small

async function onCustomer(context: TestContext, size?: Size): Promise<Tab> {
  const tab = await browsing(context, supervisor, size)
  await tab.go((await follow(tab.client, customer.name)).route)
  return tab
}

async function onCleaner(context: TestContext, size?: Size): Promise<Tab> {
  const tab = await browsing(context, supervisor, size)
  await tab.go((await follow(tab.client, fi.nav.cleaners, cleaner.name)).route)
  return tab
}

async function at(context: TestContext, route: string, size?: Size): Promise<Tab> {
  const tab = await browsing(context, supervisor, size)
  await tab.go(route)
  return tab
}

async function signedOut(context: TestContext): Promise<Tab> {
  const tab = await browsing(context)
  await tab.go('/signin')
  return tab
}

async function entering(context: TestContext, username: string, password = ''): Promise<Tab> {
  const tab = await signedOut(context)
  await tab.type(marks.signName, username)
  await tab.type(marks.signPassword, password)
  await tab.follow(marks.enter)
  return tab
}

async function themed(context: TestContext, theme: string): Promise<unknown> {
  const tab = await browsing(context)
  await tab.dress(config.themeCookie, theme)
  await tab.go('/signin')
  return tab.ask('styles', marks.body, paints)
}

test(async function test_272_menu_of_the_top_bar_closes_on_a_click_outside_it(context) {
  const tab = await signedOut(context)
  await tab.click(marks.menu)
  const open = await tab.ask('count', marks.openMenu)
  await tab.click(marks.heading)
  assert.deepEqual([open, await tab.ask('count', marks.openMenu)], [1, 0])
})

test(async function test_273_top_bar_stays_in_view_when_the_content_is_scrolled(context) {
  const tab = await onCustomer(context, small)
  assert.equal(await tab.ask('scrolledTop', marks.bar), 0)
})

test(async function test_274_sign_in_form_is_centred_across_the_window(context) {
  const tab = await signedOut(context)
  assert.ok(Number(await tab.ask('offCentre', marks.signin, marks.window)) <= 1)
})

test(async function test_275_name_of_the_program_stands_in_the_middle_of_the_top_bar(context) {
  const tab = await at(context, '/customers')
  assert.ok(Number(await tab.ask('offCentre', marks.brand, marks.bar)) <= 1)
})

test(async function test_276_period_shown_is_named_in_the_middle(context) {
  const tab = await at(context, '/week')
  assert.ok(Number(await tab.ask('offCentre', marks.period, marks.browse)) <= 1)
})

test(async function test_277_every_text_is_set_in_nunito_sans_bold(context) {
  const tab = await onCustomer(context)
  assert.deepEqual(await tab.ask('unlettered', font.family, font.weight), [])
})

test(async function test_278_font_of_the_texts_is_loaded(context) {
  const tab = await signedOut(context)
  assert.equal(await tab.ask('fontReady', font.face), true)
})

test(async function test_279_dark_theme_is_white_on_dark_blue(context) {
  assert.deepEqual(await themed(context, dark), setup.browser.dark)
})

test(async function test_280_light_theme_is_dark_blue_on_white(context) {
  assert.deepEqual(await themed(context, light), setup.browser.light)
})

test(async function test_281_automatic_theme_follows_the_setting_of_the_system(context) {
  const tab = await browsing(context)
  await tab.prefer(dark)
  await tab.go('/signin')
  assert.deepEqual(await tab.ask('styles', marks.body, paints), setup.browser.dark)
})

test(async function test_282_scrollbar_is_shown_wherever_a_part_scrolls(context) {
  const tab = await onCustomer(context, small)
  assert.equal(await tab.ask('bare'), 0)
})

test(async function test_283_save_button_is_blue_beside_a_cancel_button(context) {
  const tab = await onCustomer(context)
  await tab.click(marks.notesButton)
  assert.equal(await tab.ask('hue', marks.notesSave), 'blue')
})

test(async function test_284_recurring_shifts_stand_at_the_left_of_the_week_in_a_wide_window(context) {
  const tab = await onCustomer(context, wide)
  assert.equal(await tab.ask('leftOf', marks.rules, marks.week), true)
})

test(async function test_285_regular_cleaners_stand_at_the_right_of_the_week_in_a_wide_window(context) {
  const tab = await onCustomer(context, wide)
  assert.equal(await tab.ask('leftOf', marks.week, marks.regulars), true)
})

test(async function test_286_absences_stand_at_the_right_of_the_week_in_a_wide_window(context) {
  const tab = await onCleaner(context, wide)
  assert.equal(await tab.ask('leftOf', marks.week, marks.absences), true)
})

test(async function test_287_navigation_stands_in_a_side_panel_at_the_left(context) {
  const tab = await at(context, '/customers')
  assert.equal(await tab.ask('leftOf', marks.side, marks.content), true)
})

test(async function test_288_side_panel_is_a_row_under_the_top_bar_in_a_narrow_window(context) {
  const tab = await at(context, '/customers', narrow)
  assert.equal(await tab.ask('under', marks.bar, marks.side), true)
})

test(async function test_289_side_panel_stays_in_view_when_the_content_is_scrolled(context) {
  const tab = await onCustomer(context, small)
  const top = await tab.ask('top', marks.side)
  assert.equal(await tab.ask('scrolledTop', marks.side), top)
})

test(async function test_290_open_menu_of_the_top_bar_lies_over_the_content(context) {
  const tab = await at(context, '/week', wide)
  await tab.click(marks.menu)
  assert.equal(await tab.ask('overlaid', marks.menuForm, marks.gridHead), true)
})

test(async function test_291_opening_one_menu_of_the_top_bar_closes_the_other(context) {
  const tab = await signedOut(context)
  await tab.click(marks.menu)
  await tab.click(marks.secondMenu)
  assert.equal(await tab.ask('count', marks.openMenu), 1)
})

test(async function test_292_clock_goes_on_without_the_page_being_loaded_anew(context) {
  const tab = await signedOut(context)
  assert.equal(await tab.ask('ticks', marks.seconds, setup.browser.patience), true)
})

test(async function test_293_clock_stands_to_the_right_of_the_name_of_the_program(context) {
  const tab = await signedOut(context)
  assert.equal(await tab.ask('leftOf', marks.brand, marks.clock), true)
})

test(async function test_294_sign_in_form_stands_above_the_middle_of_the_height(context) {
  const tab = await signedOut(context)
  assert.equal(await tab.ask('above', marks.signin), true)
})

test(async function test_295_tabs_stand_in_the_middle_of_the_line_of_the_heading(context) {
  const tab = await at(context, '/week')
  assert.ok(Number(await tab.ask('offCentre', marks.tabs, marks.head)) <= 1)
})

test(async function test_296_day_in_a_year_shows_the_number_of_its_shifts_in_a_wide_window(context) {
  const tab = await at(context, '/year')
  assert.equal(await tab.ask('count', marks.daySums), busyDays)
})

test(async function test_297_hourglass_turns_when_a_page_is_left(context) {
  const tab = await signedOut(context)
  assert.deepEqual(await tab.ask('leaving', marks.wait, marks.glass), setup.browser.waiting)
})

test(async function test_298_no_hourglass_shows_on_a_page_that_has_loaded(context) {
  const tab = await signedOut(context)
  assert.equal(await tab.ask('count', marks.wait), 0)
})

test(async function test_299_hourglass_does_not_keep_the_user_from_clicking(context) {
  const tab = await signedOut(context)
  assert.equal(await tab.ask('style', marks.wait, 'pointerEvents'), 'none')
})

test(async function test_300_headings_of_a_list_stay_in_view_when_the_list_is_scrolled(context) {
  const tab = await at(context, '/customers', low)
  await tab.ask('scrolledTop', marks.listHead)
  assert.equal(await tab.ask('hit', marks.listHead), headCell)
})

test(async function test_301_status_in_the_overview_has_one_colour_for_assigned_and_another_for_unassigned(context) {
  const tab = await at(context, '/customers')
  const assigned = await tab.ask('styles', marks.staffedStatus, paints)
  assert.notDeepEqual(await tab.ask('styles', marks.openStatus, paints), assigned)
})

test(async function test_302_item_of_the_navigation_of_the_page_shown_has_a_frame(context) {
  const tab = await at(context, '/customers')
  assert.equal(await tab.ask('style', marks.sideCurrent, 'outlineStyle'), 'solid')
})

test(async function test_303_unfolded_row_has_a_frame(context) {
  const tab = await at(context, '/week', small)
  assert.notEqual(await tab.ask('style', marks.unfoldedCell, 'boxShadow'), 'none')
})

test(async function test_304_popup_is_laid_over_a_darkened_page(context) {
  const tab = await onCustomer(context)
  await tab.click(marks.notesButton)
  assert.equal(await tab.ask('veiled', marks.notes, setup.browser.clear), true)
})

test(async function test_305_guest_signs_in_with_the_password_left_empty(context) {
  const tab = await entering(context, config.guestUsername)
  assert.deepEqual(await tab.ask('texts', marks.heading), [fi.title.schedule])
})

test(async function test_306_text_of_a_failed_sign_in_is_seen_without_scrolling(context) {
  const tab = await entering(context, supervisor.username, cleaner.password)
  assert.equal(await tab.ask('hit', marks.denied), paragraph)
})

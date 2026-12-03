import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays } from '../../src/domain/dates.ts'
import { browsing } from '../support/browser.ts'
import type { Tab } from '../support/browser.ts'
import { config, fixture, setup, supervisor, today } from '../support/harness.ts'

const { audit } = setup
const { marks, small } = setup.browser
const [cleaner] = fixture.cleaners
const [word = ''] = (fixture.customers[0]?.name ?? '').split(' ')
const [, dark, light] = Object.keys(config.themes)
const counted = /\{count\}/
const slotDay = addDays(today, setup.inputs.slot.in_days)
const slotAt = (time = ''): string => ['[data-lane="', slotDay, '"][aria-label$="', time, '"]'].join('')
const rounds = [
  { who: undefined, routes: audit.visitor },
  { who: supervisor, routes: audit.supervisor },
  { who: cleaner, routes: audit.cleaner },
]

type Look = { size?: typeof small; theme?: string }

type Ask = (tab: Tab) => Promise<unknown>

function listed(found: unknown): string[] {
  return Array.isArray(found) ? found.map(String) : []
}

async function surveyed(context: TestContext, ask: Ask, look: Look = {}): Promise<string[]> {
  const found: string[] = []
  for (const { who, routes } of rounds) {
    const tab = await browsing(context, who, look.size)
    if (look.theme) await tab.dress(config.themeCookie, look.theme)
    for (const route of routes) {
      await tab.go(route)
      await tab.press('Tab')
      found.push(...listed(await ask(tab)).map((each) => [route, each].join(' ')))
    }
  }
  return found
}

async function inPopup(context: TestContext): Promise<Tab> {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.popup)
  await tab.click(marks.pencil)
  await tab.press('Tab')
  return tab
}

function nameless(roles: string[]): Ask {
  return async (tab) => {
    const parts = await tab.parts()
    return parts.filter((part) => roles.includes(part.role) && part.name === '').map((part) => part.role)
  }
}

function holding(words: string[]): Ask {
  return async (tab) => {
    await tab.ask('unveil')
    const fields = (await tab.parts()).filter((part) => audit.fields.includes(part.role))
    return fields.filter((field) => words.some((word) => field.name.includes(word))).map((field) => field.name)
  }
}

async function borrowed(tab: Tab): Promise<unknown> {
  await tab.ask('unveil')
  const buttons = (await tab.parts()).filter((part) => audit.buttons.includes(part.role) && part.name !== '')
  return holding(buttons.map((button) => button.name))(tab)
}

async function wordless(tab: Tab): Promise<unknown> {
  await tab.ask('unveil')
  return tab.ask('wordless')
}

async function unveiled(tab: Tab): Promise<unknown> {
  await tab.ask('unveil')
  return nameless(audit.popups)(tab)
}

async function choosing(context: TestContext): Promise<Tab> {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.popup)
  await tab.click(marks.assign)
  await tab.until(1, 'count', audit.expanded)
  return tab
}

async function spread(tab: Tab): Promise<unknown> {
  await tab.ask('whole')
  const before = listed(await tab.ask('cut'))
  await tab.ask('spaced')
  return listed(await tab.ask('cut')).filter((each) => !before.includes(each))
}

async function squeezed(tab: Tab): Promise<unknown> {
  return [...listed(await tab.ask('cut')), ...listed(await tab.ask('spilling'))]
}

test(async function test_318_every_image_has_a_text_alternative(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.images)), [])
})

test(async function test_319_every_link_has_a_name(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.links)), [])
})

test(async function test_320_every_button_has_a_name(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.buttons)), [])
})

test(async function test_321_every_field_of_a_page_has_a_label(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.fields)), [])
})

test(async function test_322_every_field_of_a_popup_has_a_label(context) {
  const tab = await inPopup(context)
  assert.deepEqual(await nameless(audit.fields)(tab), [])
})

test(async function test_323_every_open_popup_has_a_name(context) {
  assert.deepEqual(await surveyed(context, unveiled), [])
})

test(async function test_324_text_of_the_light_theme_stands_out_from_its_background(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('faint'), { theme: light }), [])
})

test(async function test_325_text_of_the_dark_theme_stands_out_from_its_background(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('faint'), { theme: dark }), [])
})

test(async function test_326_edge_of_every_field_stands_out_from_the_page(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('pale'), { theme: light }), [])
})

test(async function test_327_every_target_is_large_enough_or_stands_apart(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('cramped')), [])
})

test(async function test_328_every_control_shows_that_it_has_focus(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('unmarked')), [])
})

test(async function test_329_no_control_with_focus_is_wholly_hidden_by_other_content(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('covered')), [])
})

test(async function test_330_everything_made_to_be_clicked_can_take_focus(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('mouseOnly'), { size: small }), [])
})

test(async function test_331_name_of_a_control_holds_its_visible_label(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('mislabelled')), [])
})

test(async function test_332_button_that_unfolds_a_row_tells_whether_the_row_is_open(context) {
  const tab = await browsing(context, supervisor, small)
  await tab.go(audit.folded)
  assert.equal(await tab.ask('count', audit.telling), await tab.ask('count', audit.counts))
})

test(async function test_333_no_page_scrolls_sideways_in_a_window_320_pixels_wide(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('spilling'), { size: audit.narrow }), [])
})

test(async function test_334_no_text_is_cut_off_at_twice_the_size(context) {
  assert.deepEqual(await surveyed(context, squeezed, { size: audit.doubled }), [])
})

test(async function test_335_no_text_is_cut_off_by_wider_spacing(context) {
  assert.deepEqual(await surveyed(context, spread), [])
})

test(async function test_336_every_target_is_large_enough_in_a_narrow_window(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('cramped'), { size: audit.narrow }), [])
})

test(async function test_337_content_keeps_room_in_a_narrow_and_low_window(context) {
  const tab = await browsing(context, supervisor, audit.narrow)
  await tab.go(audit.list)
  const [, height = 0] = listed(await tab.ask('room', marks.content)).map(Number)
  assert.ok(height >= audit.room)
})

test(async function test_338_menu_names_what_it_chooses(context) {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.list)
  const names = (await tab.parts()).filter((part) => audit.menus.includes(part.role)).map((part) => part.name)
  const labels = [fi.theme.label, fi.language.label]
  assert.deepEqual(labels.map((label, index) => names[index]?.includes(label)), [true, true])
})

test(async function test_339_search_announces_how_many_rows_it_leaves(context) {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.list)
  await tab.type(marks.search, word)
  const said = [fi.list.found.replace(counted, String(1))]
  assert.deepEqual(await tab.until(said, 'texts', audit.said), said)
})

test(async function test_340_popup_warns_before_the_session_ends(context) {
  const tab = await browsing(context, supervisor)
  await tab.client.ask(audit.ending)
  await tab.go(audit.list)
  assert.equal(await tab.until(1, 'count', audit.warning), 1)
})

test(async function test_341_chooser_tells_that_its_list_is_open(context) {
  const tab = await choosing(context)
  assert.equal(await tab.ask('count', audit.expanded), 1)
})

test(async function test_342_escape_closes_the_list_of_a_chooser_and_leaves_its_popup_open(context) {
  const tab = await choosing(context)
  await tab.press('Escape')
  assert.equal(await tab.ask('count', marks.openShift), 1)
})

test(async function test_343_escape_gives_up_a_drag_over_slots(context) {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.drag)
  const [from, , to] = setup.inputs.crowd
  const before = Number(await tab.ask('count', marks.times))
  await tab.grab(slotAt(from), slotAt(to))
  await tab.press('Escape')
  await tab.drop(slotAt(to))
  assert.equal(await tab.until(before + 1, 'count', marks.times), before)
})

test(async function test_344_block_of_an_unassigned_shift_has_a_dashed_frame(context) {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.folded)
  assert.equal(await tab.ask('style', audit.vacant, 'outlineStyle'), 'dashed')
})

test(async function test_345_fills_of_unassigned_and_ended_stand_out_in_the_dark_theme(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('dim', audit.fills), { theme: dark }), [])
})

test(async function test_346_every_table_has_a_name(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.tables)), [])
})

test(async function test_347_no_field_is_named_with_the_star_of_a_required_field(context) {
  assert.deepEqual(await surveyed(context, holding([audit.star])), [])
})

test(async function test_348_no_field_is_named_with_the_text_of_a_button(context) {
  assert.deepEqual(await surveyed(context, borrowed), [])
})

test(async function test_349_row_of_a_month_is_headed_by_the_word_week_and_its_number(context) {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.month)
  const heads = (await tab.parts()).filter((part) => part.role === 'rowheader')
  assert.deepEqual(heads.filter((head) => !head.name.startsWith(fi.schedule.week)).map((head) => head.name), [])
})

test(async function test_350_every_control_without_words_has_a_tooltip(context) {
  const wide = await surveyed(context, wordless)
  assert.deepEqual([...wide, ...(await surveyed(context, wordless, { size: audit.doubled }))], [])
})

test(async function test_351_icons_beside_the_menus_of_the_top_bar_are_named(context) {
  const tab = await browsing(context, supervisor)
  await tab.go(audit.month)
  const pictures = (await tab.parts()).filter((part) => audit.pictures.includes(part.role))
  assert.deepEqual(pictures.map((picture) => picture.name), [fi.theme.label, fi.language.label])
})

test(async function test_352_item_of_a_navigation_that_marks_where_the_user_is_is_reached_by_tab(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('untabbed', audit.marked)), [])
})

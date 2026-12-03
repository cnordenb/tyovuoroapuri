import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { TestContext } from 'node:test'
import { browsing } from '../support/browser.ts'
import type { Tab } from '../support/browser.ts'
import { config, fixture, setup, supervisor } from '../support/harness.ts'

const { audit } = setup
const { marks, small } = setup.browser
const [cleaner] = fixture.cleaners
const [, dark, light] = Object.keys(config.themes)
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

async function spread(tab: Tab): Promise<unknown> {
  const before = listed(await tab.ask('cut'))
  await tab.ask('spaced')
  return listed(await tab.ask('cut')).filter((each) => !before.includes(each))
}

async function squeezed(tab: Tab): Promise<unknown> {
  return [...listed(await tab.ask('cut')), ...listed(await tab.ask('spilling'))]
}

test(async function test_297_every_image_has_a_text_alternative(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.images)), [])
})

test(async function test_298_every_link_has_a_name(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.links)), [])
})

test(async function test_299_every_button_has_a_name(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.buttons)), [])
})

test(async function test_300_every_field_of_a_page_has_a_label(context) {
  assert.deepEqual(await surveyed(context, nameless(audit.fields)), [])
})

test(async function test_301_every_field_of_a_popup_has_a_label(context) {
  const tab = await inPopup(context)
  assert.deepEqual(await nameless(audit.fields)(tab), [])
})

test(async function test_302_every_open_popup_has_a_name(context) {
  context.todo()
  const tab = await inPopup(context)
  assert.deepEqual(await nameless(audit.popups)(tab), [])
})

test(async function test_303_text_of_the_light_theme_stands_out_from_its_background(context) {
  context.todo()
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('faint'), { theme: light }), [])
})

test(async function test_304_text_of_the_dark_theme_stands_out_from_its_background(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('faint'), { theme: dark }), [])
})

test(async function test_305_edge_of_every_field_stands_out_from_the_page(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('pale'), { theme: light }), [])
})

test(async function test_306_every_target_is_large_enough_or_stands_apart(context) {
  context.todo()
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('cramped')), [])
})

test(async function test_307_every_control_shows_that_it_has_focus(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('unmarked')), [])
})

test(async function test_308_no_control_with_focus_is_wholly_hidden_by_other_content(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('covered')), [])
})

test(async function test_309_everything_made_to_be_clicked_can_take_focus(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('mouseOnly'), { size: small }), [])
})

test(async function test_310_name_of_a_control_holds_its_visible_label(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('mislabelled')), [])
})

test(async function test_311_button_that_unfolds_a_row_tells_whether_the_row_is_open(context) {
  const tab = await browsing(context, supervisor, small)
  await tab.go(audit.folded)
  assert.equal(await tab.ask('count', audit.telling), await tab.ask('count', audit.counts))
})

test(async function test_312_no_page_scrolls_sideways_in_a_window_320_pixels_wide(context) {
  assert.deepEqual(await surveyed(context, (tab) => tab.ask('spilling'), { size: audit.narrow }), [])
})

test(async function test_313_no_text_is_cut_off_at_twice_the_size(context) {
  assert.deepEqual(await surveyed(context, squeezed, { size: audit.doubled }), [])
})

test(async function test_314_no_text_is_cut_off_by_wider_spacing(context) {
  context.todo()
  assert.deepEqual(await surveyed(context, spread), [])
})

import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { extname, join } from 'node:path'
import { test } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { readText } from '../../src/config.ts'
import { actions, config, dated, everyPage, fixture, follow, languageOf, parts } from '../support/harness.ts'
import { setup, start, supervising, text, today } from '../support/harness.ts'
import type { Page } from '../support/harness.ts'

const { audit } = setup
const title = /<title>[^<]*\S[^<]*<\/title>/
const landmark = /<main\b/g
const heading = /<h([1-6])\b/g
const ordered = /\stabindex="[1-9]/
const identity = /\sid="([^"]+)"/g
const unscoped = /<th(?=[\s>])(?![^>]*\sscope=)/
const spoken = /name="language" value="(\w+)" lang="(\w+)"/g
const purpose = /name="(\w+)"[^>]*autocomplete="([\w-]+)"/g
const skip = /<body>\s*<a class="skip" href="#main">/
const reached = /<main id="main"/
const naming = /<nav[^>]*aria-label="([^"]*)"/g
const titled = /<title>([^<]*)<\/title>/
const present = /\saria-current="date"/
const busy = /<td class="[^"]*busy[^"]*">[\s\S]*?<\/td>/g
const worded = /class="unseen"/
const shortened = /<abbr\s/g
const spelled = /<abbr[^>]*aria-hidden="true">[^<]*<\/abbr><span\s+class="unseen">/g
const block = /<div class="chip[^>]*>([\s\S]{0,40})/g
const away = /<th scope="col"[^>]*class="off">(?:(?!<\/th>)[\s\S])*class="unseen"/
const needed = /<input[^>]*\srequired[\s>]/
const hinted = /class="must"/
const wrong = /name="name"[^>]*aria-invalid="true"/
const faulted = /name="(\w+)"[^>]*aria-invalid="true"/g
const described = /name="name"[^>]*aria-describedby="([\w-]+)"/
const alerted = /<p role="alert">([^<]*)</
const changing = 'shifts/\\d+/edit'

function named(page: Page): string {
  return parts(page.body, 'h1', '').map(text).join()
}

function levels(page: Page): number[] {
  return [...page.body.matchAll(heading)].map(([, level]) => Number(level))
}

function skips(page: Page): boolean {
  return levels(page).some((level, index, all) => level > (all[index - 1] ?? 0) + 1)
}

function twice(page: Page): boolean {
  const ids = [...page.body.matchAll(identity)].map(([, id]) => id)
  return new Set(ids).size < ids.length
}

async function failing(pages: Promise<Page[]>, fails: (page: Page) => boolean): Promise<string[]> {
  return (await pages).filter(fails).map(named)
}

test(async function test_286_every_page_has_a_title(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => !title.test(page.body)), [])
})

test(async function test_287_every_page_states_a_language_that_the_program_offers(context) {
  const offered = Object.keys(config.languages)
  assert.deepEqual(await failing(everyPage(context), (page) => !offered.includes(languageOf(page.body))), [])
})

test(async function test_288_every_page_has_one_main_part(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => [...page.body.matchAll(landmark)].length !== 1), [])
})

test(async function test_289_every_page_has_one_main_heading(context) {
  const mains = (page: Page): number => levels(page).filter((level) => level === 1).length
  assert.deepEqual(await failing(everyPage(context), (page) => mains(page) !== 1), [])
})

test(async function test_290_no_page_skips_a_level_of_heading(context) {
  assert.deepEqual(await failing(everyPage(context), skips), [])
})

test(async function test_291_no_control_has_a_place_of_its_own_in_the_order_of_focus(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => ordered.test(page.body)), [])
})

test(async function test_292_no_page_uses_an_id_twice(context) {
  assert.deepEqual(await failing(everyPage(context), twice), [])
})

test(async function test_293_every_heading_cell_of_a_table_says_what_it_heads(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => unscoped.test(page.body)), [])
})

test(async function test_294_button_of_a_language_is_marked_as_being_in_that_language(context) {
  const page = await (await start(context)).get(audit.visitor[0])
  const marked = [...page.body.matchAll(spoken)].filter(([, code, language]) => code === language)
  assert.deepEqual(marked.map(([, code]) => code), Object.keys(config.languages))
})

test(async function test_295_fields_of_the_sign_in_form_state_their_purpose(context) {
  const page = await (await start(context)).get(audit.visitor[0])
  const stated = [...page.body.matchAll(purpose)].map(([, name, value]) => [name, value])
  assert.deepEqual(Object.fromEntries(stated), audit.purposes)
})

test(function test_296_no_style_sheet_locks_the_orientation_of_the_window() {
  const sheets = readdirSync(audit.styles).filter((file) => extname(file) === audit.sheet)
  assert.deepEqual(sheets.filter((file) => readText(join(audit.styles, file)).includes(audit.lock)), [])
})

test(function test_297_session_lasts_at_least_twenty_hours() {
  assert.ok(config.sessionSeconds >= audit.longest)
})

test(async function test_298_first_link_of_every_page_leads_to_its_main_part(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => !(skip.test(page.body) && reached.test(page.body))), [])
})

test(async function test_299_no_two_navigations_of_a_page_share_a_name(context) {
  const names = (page: Page): string[] => [...page.body.matchAll(naming)].map(([, name = '']) => name)
  assert.deepEqual(await failing(everyPage(context), (page) => new Set(names(page)).size < names(page).length), [])
})

test(async function test_300_pages_of_two_customers_have_different_titles(context) {
  const client = await supervising(context)
  const [one, other] = audit.customers
  const title = async (route = ''): Promise<string | undefined> => titled.exec((await client.get(route)).body)?.[1]
  assert.notEqual(await title(one), await title(other))
})

test(async function test_301_today_is_marked_as_the_present_date_in_every_grid(context) {
  const client = await supervising(context)
  const unmarked: string[] = []
  for (const route of audit.grids) if (!present.test((await client.get(route)).body)) unmarked.push(route)
  assert.deepEqual(unmarked, [])
})

test(async function test_302_day_of_the_year_with_shifts_says_so_in_words(context) {
  const page = await (await supervising(context)).get(audit.year)
  const days = [...page.body.matchAll(busy)].map(([day]) => worded.test(day))
  assert.ok(days.length > 0 && !days.includes(false))
})

test(async function test_303_heading_of_a_weekday_of_the_year_gives_its_whole_name(context) {
  const page = await (await supervising(context)).get(audit.year)
  assert.equal([...page.body.matchAll(spelled)].length, [...page.body.matchAll(shortened)].length)
})

test(async function test_304_block_says_its_state_and_kind_in_words(context) {
  const page = await (await supervising(context)).get(audit.popup)
  const blocks = [...page.body.matchAll(block)].map(([, inside = '']) => worded.test(inside))
  assert.ok(blocks.length > 0 && !blocks.includes(false))
})

test(async function test_305_day_of_an_absence_says_so_in_words(context) {
  const client = await supervising(context)
  await client.post(audit.absence, { from_date: today, to_date: today })
  assert.match((await client.get(audit.person)).body, away)
})

test(async function test_306_page_with_a_required_field_says_how_such_fields_are_marked(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => needed.test(page.body) && !hinted.test(page.body)), [])
})

test(async function test_307_refused_form_marks_the_field_that_is_wrong(context) {
  const page = await (await supervising(context)).post(audit.form, audit.blank)
  assert.match(page.body, wrong)
})

test(async function test_308_field_that_is_wrong_is_tied_to_words_that_say_what_it_needs(context) {
  const page = await (await supervising(context)).post(audit.form, audit.blank)
  const [, id = ''] = described.exec(page.body) ?? []
  assert.ok(id !== '' && page.body.includes(['id="', id, '"'].join('')))
})

test(async function test_309_shift_refused_for_its_times_is_told_so_in_words(context) {
  const client = await supervising(context)
  const { page } = await follow(client, fixture.customers[2].name)
  const refused = await client.post(actions(page.body, changing)[0] ?? '', dated(setup.inputs.backwards))
  assert.equal(alerted.exec(refused.body)?.[1], fi.error.order)
})

test(async function test_310_refused_form_of_a_cleaner_marks_the_field_that_is_wrong(context) {
  const unnamed = { ...setup.inputs.cleaner, name: audit.blank.name }
  const page = await (await supervising(context)).post(audit.hire, unnamed)
  assert.deepEqual([...page.body.matchAll(faulted)].map(([, name]) => name), ['name'])
})

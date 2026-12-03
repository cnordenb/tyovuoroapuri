import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { extname, join } from 'node:path'
import { test } from 'node:test'
import { readText } from '../../src/config.ts'
import { config, everyPage, languageOf, parts, setup, start, text } from '../support/harness.ts'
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

test(async function test_285_every_page_has_a_title(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => !title.test(page.body)), [])
})

test(async function test_286_every_page_states_a_language_that_the_program_offers(context) {
  const offered = Object.keys(config.languages)
  assert.deepEqual(await failing(everyPage(context), (page) => !offered.includes(languageOf(page.body))), [])
})

test(async function test_287_every_page_has_one_main_part(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => [...page.body.matchAll(landmark)].length !== 1), [])
})

test(async function test_288_every_page_has_one_main_heading(context) {
  const mains = (page: Page): number => levels(page).filter((level) => level === 1).length
  assert.deepEqual(await failing(everyPage(context), (page) => mains(page) !== 1), [])
})

test(async function test_289_no_page_skips_a_level_of_heading(context) {
  assert.deepEqual(await failing(everyPage(context), skips), [])
})

test(async function test_290_no_control_has_a_place_of_its_own_in_the_order_of_focus(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => ordered.test(page.body)), [])
})

test(async function test_291_no_page_uses_an_id_twice(context) {
  assert.deepEqual(await failing(everyPage(context), twice), [])
})

test(async function test_292_every_heading_cell_of_a_table_says_what_it_heads(context) {
  assert.deepEqual(await failing(everyPage(context), (page) => unscoped.test(page.body)), [])
})

test(async function test_293_button_of_a_language_is_marked_as_being_in_that_language(context) {
  const page = await (await start(context)).get(audit.visitor[0])
  const marked = [...page.body.matchAll(spoken)].filter(([, code, language]) => code === language)
  assert.deepEqual(marked.map(([, code]) => code), Object.keys(config.languages))
})

test(async function test_294_fields_of_the_sign_in_form_state_their_purpose(context) {
  const page = await (await start(context)).get(audit.visitor[0])
  const stated = [...page.body.matchAll(purpose)].map(([, name, value]) => [name, value])
  assert.deepEqual(Object.fromEntries(stated), audit.purposes)
})

test(function test_295_no_style_sheet_locks_the_orientation_of_the_window() {
  const sheets = readdirSync(audit.styles).filter((file) => extname(file) === audit.sheet)
  assert.deepEqual(sheets.filter((file) => readText(join(audit.styles, file)).includes(audit.lock)), [])
})

test(function test_296_session_lasts_at_least_twenty_hours(context) {
  context.todo()
  assert.ok(config.sessionSeconds >= audit.longest)
})

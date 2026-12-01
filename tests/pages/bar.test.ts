import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { status } from '../../src/web.ts'
import { config, everyPage, fixture, follow, languageOf, linkTo, links, parts } from '../support/harness.ts'
import { setup, signedIn, start, supervising, supervisor, text } from '../support/harness.ts'
import type { Client, Page } from '../support/harness.ts'

const languages = Object.entries(config.languages)
const flagged = /<button name="language" value="(\w+)"[^>]*>\s*<img class="flag" src="[^"]*\/(\w+)\.svg"[^>]*>([^<]*)/g
const themed = /name="theme" value="(\w+)"/g
const tags = /<[^>]*>|\s/g
const summaryEnd = '</summary>'
const languageButton = 'name="language"'
const themeButton = 'name="theme"'
const themeOf = /data-theme="(\w+)"/
const chosen = /aria-current="true"/g
const [customer] = fixture.customers
const [cleaner] = fixture.cleaners
const [, other] = Object.keys(config.languages)
const [, dark] = Object.keys(config.themes)
const signing = '/signin'
const typed = (value: string): string => ['value="', value, '"'].join('')

async function sideOf(client: Client, route: string): Promise<string> {
  return parts((await client.get(route)).body, 'nav', 'class="side"').join()
}

function failed(client: Client): Promise<Page> {
  return client.post('/signin', { username: supervisor.username, password: cleaner.password })
}

function clockOf(body: string): string {
  return parts(body, 'div', 'class="clock"').join().replace(tags, '')
}

test(async function test_050_landing_page_shows_the_supervisor_a_schedule(context) {
  const client = await supervising(context)
  assert.deepEqual(parts((await client.get('/')).body, 'h1', '').map(text), [fi.title.schedule])
})

test(async function test_051_language_is_chosen_from_one_dropdown_menu(context) {
  const client = await start(context)
  const menus = parts((await client.get('/signin')).body, 'details', 'class="menu"')
  assert.equal(menus.filter((menu) => menu.includes(languageButton)).length, 1)
})

test(async function test_052_menu_of_languages_shows_each_flag_and_own_name(context) {
  const client = await start(context)
  const { body } = await client.get('/signin')
  const shown = [...body.matchAll(flagged)].map(([, code, flag, name]) => [code, flag, name.trim()])
  assert.deepEqual(shown, languages.map(([code, name]) => [code, code, name]))
})

test(async function test_053_every_page_offers_the_three_themes(context) {
  const offered = (body: string): string => [...body.matchAll(themed)].map(([, code]) => code).join()
  const pages = await everyPage(context)
  assert.deepEqual(pages.filter((page) => offered(page.body) !== Object.keys(config.themes).join()), [])
})

test(async function test_054_top_bar_shows_the_current_date_and_time(context) {
  const client = await start(context)
  assert.equal(clockOf((await client.get('/signin')).body), setup.shown.date + setup.shown.clock)
})

test(async function test_055_navigation_marks_the_page_the_user_is_on(context) {
  const client = await supervising(context)
  const [side] = parts((await client.get('/customers')).body, 'nav', 'class="side"')
  assert.deepEqual(parts(side, 'span', 'aria-current="page"'), [fi.nav.overview])
})

test(async function test_056_date_is_written_day_month_year_in_every_language(context) {
  const client = await start(context)
  const dates: string[] = []
  for (const [language] of languages) {
    await client.post('/language', { language, back: '/signin' })
    dates.push(clockOf((await client.get('/signin')).body).slice(0, setup.shown.date.length))
  }
  assert.deepEqual(dates, languages.map(() => setup.shown.date))
})

test(async function test_057_closed_menu_of_the_top_bar_shows_only_an_icon_or_a_flag(context) {
  const client = await start(context)
  const menus = parts((await client.get('/signin')).body, 'details', 'class="menu"')
  assert.deepEqual(menus.map((menu) => text(menu.split(summaryEnd)[0])), ['', ''])
})

test(async function test_058_signed_out_visitor_is_shown_no_navigation(context) {
  const client = await start(context)
  assert.equal(await sideOf(client, '/signin'), '')
})

test(async function test_059_navigation_of_the_supervisor_leads_to_schedule_customers_and_cleaners(context) {
  const client = await supervising(context)
  const side = await sideOf(client, (await follow(client, customer.name)).route)
  assert.deepEqual(links(side).map((link) => link.route), ['/', '/customers', '/cleaners'])
})

test(async function test_060_navigation_of_a_cleaner_leads_to_schedule_and_own_shifts(context) {
  const client = await signedIn(context, cleaner)
  assert.equal(text(await sideOf(client, '/')), [fi.title.schedule, fi.title.myshifts].join(' '))
})

test(async function test_061_navigation_marks_the_list_of_a_page_further_in(context) {
  const client = await supervising(context)
  const side = await sideOf(client, (await follow(client, customer.name)).route)
  assert.deepEqual(parts(side, 'a', 'aria-current="true"'), [fi.nav.overview])
})

test(async function test_062_top_bar_shows_the_username_of_the_signed_in_user(context) {
  const client = await supervising(context)
  const [bar] = parts((await client.get('/')).body, 'header', '')
  assert.ok(parts(bar, 'span', '').includes(supervisor.username))
})

test(async function test_063_signed_in_user_signs_out(context) {
  const client = await supervising(context)
  await client.post('/signout')
  assert.equal((await client.get('/')).location, '/signin')
})

test(async function test_064_theme_is_chosen_from_one_dropdown_menu(context) {
  const client = await start(context)
  const menus = parts((await client.get('/signin')).body, 'details', 'class="menu"')
  assert.equal(menus.filter((menu) => menu.includes(themeButton)).length, 1)
})

test(async function test_065_menu_of_themes_shows_each_theme_by_its_name(context) {
  const client = await start(context)
  const names = parts((await client.get('/signin')).body, 'button', themeButton).map(text)
  assert.deepEqual(names, [fi.theme.auto, fi.theme.dark, fi.theme.light])
})

test(async function test_066_chosen_theme_is_remembered_in_the_browser(context) {
  const client = await start(context)
  await client.post('/theme', { theme: dark, back: '/signin' })
  assert.equal(themeOf.exec((await client.get('/signin')).body)?.[1], dark)
})

test(async function test_067_language_of_a_signed_out_visitor_is_remembered_in_the_browser(context) {
  const client = await start(context)
  await client.post('/language', { language: other, back: '/signin' })
  assert.equal(languageOf((await client.get('/signin')).body), other)
})

test(async function test_068_user_stays_on_the_same_page_after_choosing_a_language(context) {
  const client = await supervising(context)
  assert.equal((await client.post('/language', { language: other, back: '/customers' })).location, '/customers')
})

test(async function test_069_menus_of_the_top_bar_mark_the_current_choice(context) {
  const client = await start(context)
  const menus = parts((await client.get('/signin')).body, 'details', 'class="menu"')
  assert.deepEqual(menus.map((menu) => menu.match(chosen)?.length), [1, 1])
})

test(async function test_070_pages_are_in_finnish_until_another_language_is_chosen(context) {
  const client = await start(context)
  assert.equal(languageOf((await client.get('/signin')).body), config.defaultLanguage)
})

test(async function test_071_title_of_a_page_names_the_page_and_the_program(context) {
  const client = await start(context)
  const title = [fi.title.signin, setup.shown.dash, fi.app.name].join(' ')
  assert.deepEqual(parts((await client.get('/signin')).body, 'title', ''), [title])
})

test(async function test_072_failed_sign_in_says_that_username_or_password_is_wrong(context) {
  assert.ok((await failed(await start(context))).body.includes(fi.error.signin))
})

test(async function test_073_failed_sign_in_keeps_the_username_that_was_typed(context) {
  assert.ok((await failed(await start(context))).body.includes(typed(supervisor.username)))
})

test(async function test_074_username_is_refused_after_too_many_failed_sign_ins(context) {
  const client = await start(context)
  for (let count = 0; count < config.signInMaxFailures; count += 1) await failed(client)
  assert.ok((await client.post('/signin', supervisor)).body.includes(fi.error.locked))
})

test(async function test_075_user_is_signed_out_when_the_session_has_run_out(context) {
  const client = await supervising(context)
  client.later()
  assert.equal((await client.get('/')).location, '/signin')
})

test(async function test_076_address_that_leads_nowhere_says_that_the_page_was_not_found(context) {
  const client = await supervising(context)
  assert.ok((await client.get(setup.shown.nowhere)).body.includes(fi.notice.missing))
})

test(async function test_077_address_that_leads_nowhere_is_answered_as_missing(context) {
  const client = await supervising(context)
  assert.equal((await client.get(setup.shown.nowhere)).status, status.missing)
})

test(async function test_078_cleaner_is_told_they_have_no_right_to_a_supervisor_page(context) {
  const client = await signedIn(context, cleaner)
  assert.ok((await client.get('/customers')).body.includes(fi.notice.forbidden))
})

test(async function test_079_page_that_refuses_offers_a_link_to_the_schedule(context) {
  const client = await signedIn(context, cleaner)
  assert.equal(linkTo((await client.get('/customers')).body, fi.nav.schedule), '/')
})

test(async function test_080_alias_address_redirects_to_the_address_of_the_program(context) {
  const client = await start(context)
  const { origin } = new URL(client.address(signing))
  const response = await fetch(origin + config.aliasPaths[0] + signing, { redirect: 'manual' })
  assert.equal(response.headers.get('location'), encodeURI(config.basePath) + signing)
})

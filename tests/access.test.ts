import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../locales/fi.json' with { type: 'json' }
import { status } from '../src/web.ts'
import { choices, config, everyPage, fixture, languageOf, linkTo, signIn, start } from './support/harness.ts'
import { actions, setup, signedIn, supervising, supervisor } from './support/harness.ts'

const [cleaner] = fixture.cleaners
const [customer] = fixture.customers
const languages = Object.keys(config.languages)
const other = languages.find((code) => code !== config.defaultLanguage) ?? ''
const guest = { username: config.guestUsername, password: '' }
const pages = setup.audit.supervisor.filter((route) => route !== setup.shown.nowhere)
const open = ['/signout', '/language', '/theme']
const ownForm = /<form[^>]*method="post">/

test(async function test_001_right_username_and_password_sign_in(context) {
  const client = await start(context)
  const page = await client.post('/signin', supervisor)
  assert.equal(page.location, '/')
})

test(async function test_002_wrong_password_does_not_sign_in(context) {
  const client = await start(context)
  const page = await client.post('/signin', { username: supervisor.username, password: cleaner.password })
  assert.equal(page.status, status.invalid)
})

test(async function test_003_signed_out_visitor_is_sent_to_the_sign_in_page(context) {
  const client = await start(context)
  const page = await client.get('/')
  assert.equal(page.location, '/signin')
})

test(async function test_004_cleaner_cannot_open_a_supervisor_page(context) {
  const client = await supervising(context)
  const route = linkTo((await client.get('/customers')).body, customer.name)
  await client.post('/signout')
  await signIn(client, cleaner)
  assert.equal((await client.get(route)).status, status.forbidden)
})

test(async function test_005_every_page_offers_the_three_languages(context) {
  const pages = await everyPage(context)
  assert.deepEqual(pages.filter((page) => choices(page.body).join() !== languages.join()), [])
})

test(async function test_006_chosen_language_is_remembered_for_the_account(context) {
  const client = await start(context)
  const language = languages.find((code) => code !== config.defaultLanguage) ?? ''
  await signIn(client, cleaner)
  await client.post('/language', { language, back: '/' })
  client.forget()
  const page = await signIn(client, cleaner)
  assert.equal(languageOf(page.body), language)
})

test(async function test_007_guest_opens_every_page_of_the_supervisor(context) {
  const client = await signedIn(context, guest)
  const statuses = []
  for (const route of pages) statuses.push((await client.get(route)).status)
  assert.deepEqual(statuses, pages.map(() => status.ok))
})

test(async function test_008_guest_is_refused_every_change(context) {
  const client = await signedIn(context, guest)
  const targets = new Set<string>()
  for (const route of pages) {
    const { body } = await client.get(route)
    for (const action of actions(body, '')) targets.add(action)
    if (ownForm.test(body)) targets.add(route)
  }
  const statuses = new Set<number>()
  for (const route of targets) if (!open.includes(route)) statuses.add((await client.post(route)).status)
  assert.deepEqual([...statuses], [status.forbidden])
})

test(async function test_009_refused_change_tells_the_guest_why(context) {
  const client = await signedIn(context, guest)
  assert.ok((await client.post('/customers/new')).body.includes(fi.notice.guest))
})

test(async function test_010_guest_sees_the_language_chosen_in_the_browser(context) {
  const client = await signedIn(context, guest)
  await client.post('/language', { language: other, back: '/' })
  assert.equal(languageOf((await client.get('/')).body), other)
})

test(async function test_011_language_chosen_by_the_guest_is_not_kept_for_the_account(context) {
  const client = await signedIn(context, guest)
  await client.post('/language', { language: other, back: '/' })
  client.forget()
  assert.equal(languageOf((await signIn(client, guest)).body), config.defaultLanguage)
})

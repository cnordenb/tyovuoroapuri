import assert from 'node:assert/strict'
import { test } from 'node:test'
import { status } from '../src/web.ts'
import { choices, config, crawl, fixture, languageOf, linkTo, signIn, start } from './support/harness.ts'
import { supervising, supervisor } from './support/harness.ts'

const [cleaner] = fixture.cleaners
const [customer] = fixture.customers
const languages = Object.keys(config.languages)

test(async function test_01_right_username_and_password_sign_in(context) {
  const client = await start(context)
  const page = await client.post('/signin', supervisor)
  assert.equal(page.location, '/')
})

test(async function test_02_wrong_password_does_not_sign_in(context) {
  const client = await start(context)
  const page = await client.post('/signin', { username: supervisor.username, password: cleaner.password })
  assert.equal(page.status, status.invalid)
})

test(async function test_03_signed_out_visitor_is_sent_to_the_sign_in_page(context) {
  const client = await start(context)
  const page = await client.get('/')
  assert.equal(page.location, '/signin')
})

test(async function test_04_cleaner_cannot_open_a_supervisor_page(context) {
  const client = await supervising(context)
  const route = linkTo((await client.get('/customers')).body, customer.name)
  await client.post('/signout')
  await signIn(client, cleaner)
  assert.equal((await client.get(route)).status, status.forbidden)
})

test(async function test_05_every_page_offers_the_three_languages(context) {
  const client = await start(context)
  const pages = await crawl(client, '/signin')
  await signIn(client, cleaner)
  pages.push(...(await crawl(client, '/')))
  await client.post('/signout')
  await signIn(client, supervisor)
  pages.push(...(await crawl(client, '/')))
  assert.deepEqual(pages.filter((page) => choices(page.body).join() !== languages.join()), [])
})

test(async function test_06_chosen_language_is_remembered_for_the_account(context) {
  const client = await start(context)
  const language = languages.find((code) => code !== config.defaultLanguage) ?? ''
  await signIn(client, cleaner)
  await client.post('/language', { language, back: '/' })
  client.forget()
  const page = await signIn(client, cleaner)
  assert.equal(languageOf(page.body), language)
})

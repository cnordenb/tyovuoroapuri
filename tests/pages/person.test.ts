import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays, showDate } from '../../src/domain/dates.ts'
import { actions, cells, config, fixture, follow, idOf, links, marked, parts, press } from '../support/harness.ts'
import { rows, setup, supervising, text, today, upcoming } from '../support/harness.ts'

const [first, , third] = fixture.customers
const [aino, bertil] = fixture.cleaners
const { inputs } = setup
const assigning = '/assign'

test(async function test_126_heading_of_a_cleaner_page_says_cleaner(context) {
  const { page } = await follow(await supervising(context), fi.nav.cleaners, aino.name)
  assert.deepEqual(parts(page.body, 'h1', '').map(text), [[fi.title.cleaner, aino.name].join(': ')])
})

test(async function test_127_cleaner_page_shows_the_shifts_of_the_cleaner_in_a_week(context) {
  const { page } = await follow(await supervising(context), fi.nav.cleaners, aino.name)
  const mine = fixture.customers.flatMap((customer) => customer.shifts).filter((shift) => {
    return shift.cleaners.includes(aino.username)
  })
  assert.equal(upcoming(page.body).length, mine.length)
})

test(async function test_128_supervisor_saves_a_note_about_a_cleaner(context) {
  const client = await supervising(context)
  const { route } = await follow(client, fi.nav.cleaners, aino.name)
  await client.post(route + '/notes', { notes: inputs.note })
  assert.deepEqual(parts((await client.get(route)).body, 'p', 'class="note"'), [inputs.note])
})

test(async function test_129_supervisor_sets_the_cities_a_cleaner_works_in(context) {
  const client = await supervising(context)
  const { route } = await follow(client, fi.nav.cleaners, aino.name)
  const form = await follow(client, fi.nav.cleaners, aino.name, fi.cleaner.change)
  await client.post(form.route, { ...inputs.cleaner, password: '' })
  assert.equal(parts((await client.get(route)).body, 'dd', '')[0], inputs.cleaner.city)
})

test(async function test_130_cleaner_is_not_assigned_in_a_city_they_do_not_work_in(context) {
  const client = await supervising(context)
  const cleaner = idOf((await follow(client, fi.nav.cleaners, bertil.name)).route)
  const { route, page } = await follow(client, third.name)
  await client.post(actions(page.body, assigning)[0], { cleaner })
  assert.deepEqual(cells((await client.get(route)).body, 'assigned'), [''])
})

test(async function test_131_clicking_a_day_of_a_month_adds_an_absence_of_that_day(context) {
  const client = await supervising(context)
  const day = addDays(today, inputs.absence.from_in_days)
  const form = await follow(client, fi.nav.cleaners, aino.name, fi.absence.add)
  await press(client, form.page.body, { from_date: day })
  const { page } = await follow(client, fi.nav.cleaners, aino.name)
  const shown = showDate(day, config.dateFormat)
  assert.ok(rows(page.body, 'absences')[0].startsWith([shown, shown].join(' ')))
})

test(async function test_132_address_of_a_shift_on_a_cleaner_page_leads_to_the_customer_page(context) {
  const client = await supervising(context)
  const { page } = await follow(client, fi.nav.cleaners, aino.name)
  const [link] = links(marked(page.body, 'div', 'chip').join()).filter((each) => first.address.startsWith(each.label))
  assert.equal(link?.route, (await follow(client, first.name)).route)
})

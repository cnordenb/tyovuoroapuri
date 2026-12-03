import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../locales/fi.json' with { type: 'json' }
import { addDays } from '../src/domain/dates.ts'
import { actions, fixture, follow, rows, setup, signIn, start, supervising, today } from './support/harness.ts'

const [aino, , cecilia] = fixture.cleaners
const { inputs } = setup
const removingCleaner = 'cleaners/\\d+/remove'
const removingAbsence = 'absences/\\d+/remove'

test(async function test_012_cleaner_sees_the_shifts_assigned_to_them(context) {
  const client = await start(context)
  await signIn(client, aino)
  const page = await client.get('/myshifts')
  const mine = fixture.customers.filter((customer) => {
    return customer.shifts.some((shift) => shift.in_days >= 0 && shift.cleaners.includes(aino.username))
  })
  const customerOf = (row: string) => fixture.customers.find((customer) => row.includes(customer.name))
  assert.deepEqual(rows(page.body, 'myshifts').map(customerOf), mine)
})

test(async function test_013_supervisor_adds_a_cleaner(context) {
  const client = await supervising(context)
  await client.post((await follow(client, fi.nav.cleaners, fi.cleaner.add)).route, inputs.cleaner)
  const { page } = await follow(client, fi.nav.cleaners)
  assert.equal(rows(page.body, 'cleaners').length, fixture.cleaners.length + 1)
})

test(async function test_014_supervisor_changes_a_cleaner(context) {
  const client = await supervising(context)
  const { route } = await follow(client, fi.nav.cleaners, aino.name)
  const form = await follow(client, fi.nav.cleaners, aino.name, fi.cleaner.change)
  await client.post(form.route, { ...inputs.cleaner, password: '' })
  assert.ok((await client.get(route)).body.includes(inputs.cleaner.email))
})

test(async function test_015_supervisor_removes_a_cleaner(context) {
  const client = await supervising(context)
  const { page } = await follow(client, fi.nav.cleaners, aino.name, fi.cleaner.change)
  await client.post(actions(page.body, removingCleaner)[0])
  const list = await follow(client, fi.nav.cleaners)
  assert.equal(rows(list.page.body, 'cleaners').length, fixture.cleaners.length - 1)
})

test(async function test_016_supervisor_adds_an_absence_as_a_range_of_dates(context) {
  const client = await supervising(context)
  const form = await follow(client, fi.nav.cleaners, aino.name, fi.absence.add)
  const from_date = addDays(today, inputs.absence.from_in_days)
  await client.post(form.route, { from_date, to_date: addDays(today, inputs.absence.to_in_days) })
  const { page } = await follow(client, fi.nav.cleaners, aino.name)
  assert.equal(rows(page.body, 'absences').length, aino.absences.length + 1)
})

test(async function test_017_supervisor_removes_an_absence(context) {
  const client = await supervising(context)
  const { route, page } = await follow(client, fi.nav.cleaners, cecilia.name)
  await client.post(actions(page.body, removingAbsence)[0])
  assert.equal(rows((await client.get(route)).body, 'absences').length, cecilia.absences.length - 1)
})

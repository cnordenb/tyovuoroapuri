import assert from 'node:assert/strict'
import { test } from 'node:test'
import fi from '../../locales/fi.json' with { type: 'json' }
import { addDays, pathOf, weekdayOf } from '../../src/domain/dates.ts'
import { actions, cells, dated, fixture, follow, linkTo, marked, parts } from '../support/harness.ts'
import { setup, signedIn, span, supervising, text, today, upcoming } from '../support/harness.ts'
import type { Client } from '../support/harness.ts'

const [first, , third] = fixture.customers
const [aino, bertil, cecilia] = fixture.cleaners
const { inputs, shown } = setup
const shifts = fixture.customers.flatMap((customer) => customer.shifts)
const open = shifts.filter((shift) => shift.cleaners.length < shift.cleaners_needed)
const tomorrow = addDays(today, 1)
const dayOf = (date: string): string => ['', 'day', pathOf(date)].join('/')
const quiet = dayOf(addDays(today, inputs.far.in_days))
const addingShift = '/shifts'
const listed = /<li class="(\w+)"/g
const titled = /class="chip[^>]*title="([^"]*)"/
const dayLink = /\/day\/[\d/]+"/g
const busy = /<td class="[^"]*busy/g
const outside = /<td class="outside">/g
const weekdays = Object.values(fi.weekday).map(String)
const months = Object.values(fi.month)

function named(body: string): string[] {
  return parts(body, 'p', 'class="period').map(text)
}

function counted(count: number, unit: string): string {
  return [count, unit].join(' ')
}

async function crowded(client: Client): Promise<string> {
  const { page } = await follow(client, third.name)
  for (const start_time of inputs.crowd) {
    const slot = { ...dated(inputs.clash), start_time, end_time: shown.closing }
    await client.post(actions(page.body, addingShift)[0], slot)
  }
  return (await client.get('/month')).body
}

test(async function test_086_schedule_is_viewed_by_year(context) {
  const client = await supervising(context)
  assert.equal(parts((await client.get('/year')).body, 'ol', 'id="schedule"').length, 1)
})

test(async function test_087_schedule_is_browsed_to_earlier_and_later_years(context) {
  const client = await supervising(context)
  const { body } = await client.get('/year')
  const years: string[] = []
  for (const label of [fi.schedule.earlier, fi.schedule.later]) {
    years.push(...named((await client.get(linkTo(body, label))).body))
  }
  assert.deepEqual(years, shown.years)
})

test(async function test_088_schedule_is_browsed_back_to_the_present_period(context) {
  const client = await supervising(context)
  assert.equal(linkTo((await client.get(shown.isoWeek.route)).body, fi.schedule.current.week), '/week')
})

test(async function test_089_choice_of_the_present_period_is_marked(context) {
  const client = await supervising(context)
  const [browse = ''] = parts((await client.get('/week')).body, 'nav', 'aria-label="' + fi.schedule.browse + '"')
  assert.deepEqual(parts(browse, 'a', 'aria-current="page"'), [fi.schedule.current.week])
})

test(async function test_090_tab_leads_to_the_period_of_the_date_shown(context) {
  const client = await supervising(context)
  const route = linkTo((await client.get(dayOf(tomorrow))).body, fi.schedule.week)
  assert.equal(route, ['', 'week', pathOf(tomorrow)].join('/'))
})

test(async function test_091_week_number_is_counted_as_iso_8601_counts_it(context) {
  const client = await supervising(context)
  assert.deepEqual(named((await client.get(shown.isoWeek.route)).body), [shown.isoWeek.name])
})

test(async function test_092_shift_stands_in_the_row_of_the_hour_it_begins_in(context) {
  const client = await supervising(context)
  const all = parts((await client.get(dayOf(tomorrow))).body, 'tr', '')
  const rows = all.filter((row) => marked(row, 'div', 'chip').length)
  const starts = shifts.filter((shift) => shift.in_days === 1).map(starting)
  assert.deepEqual(rows.flatMap((row) => cells(row, 'hour')), starts)
})

function starting(shift: { start_time: string }): string {
  return shift.start_time
}

test(async function test_093_hour_outside_the_usual_hours_shows_when_a_shift_lies_in_it(context) {
  const client = await supervising(context)
  assert.equal(cells((await client.get('/week')).body, 'hour')[0], first.shifts[0].start_time)
})

test(async function test_094_shift_on_the_schedule_shows_its_start_and_end_time(context) {
  const client = await supervising(context)
  assert.ok(cells((await client.get(dayOf(tomorrow))).body, 'time').includes(span(first.shifts[1])))
})

test(async function test_095_schedule_marks_the_shifts_that_have_ended(context) {
  const client = await supervising(context)
  const ended = shifts.filter((shift) => shift.in_days < 0)
  assert.equal(marked((await client.get('/week')).body, 'div', 'ended').length, ended.length)
})

test(async function test_096_schedule_marks_the_unassigned_shifts_for_the_supervisor(context) {
  const client = await supervising(context)
  assert.equal(cells((await client.get('/week')).body, 'mark').length, open.length)
})

test(async function test_097_no_shift_is_marked_unassigned_on_the_schedule_of_a_cleaner(context) {
  const client = await signedIn(context, bertil)
  const { body } = await client.get('/week')
  assert.deepEqual([upcoming(body).length, cells(body, 'mark').length], [1, 0])
})

test(async function test_098_schedule_shows_a_legend_that_names_its_marks(context) {
  const client = await supervising(context)
  const [legend] = parts((await client.get('/week')).body, 'ul', 'class="legend"')
  assert.deepEqual([...legend.matchAll(listed)].map(([, mark]) => mark), ['open', 'ongoing', 'ended'])
})

test(async function test_099_tooltip_of_a_shift_states_whether_it_has_begun(context) {
  const client = await supervising(context)
  assert.equal(titled.exec((await client.get(dayOf(tomorrow))).body)?.[1], fi.state.coming)
})

test(async function test_100_present_day_is_marked_and_headed_by_weekday_and_date(context) {
  const client = await supervising(context)
  const heads = parts((await client.get('/week')).body, 'th', 'aria-current="date"').map(text)
  assert.deepEqual(heads, [[weekdays[weekdayOf(today) - 1], shown.date].join(' ')])
})

test(async function test_101_row_of_the_present_hour_is_marked(context) {
  const client = await supervising(context)
  const now = parts((await client.get('/week')).body, 'tr', 'class="now"').flatMap((row) => cells(row, 'hour'))
  assert.deepEqual(now, [shown.clock.slice(0, shown.hours[0].length)])
})

test(async function test_102_shift_without_a_city_stands_in_a_last_column_of_its_own(context) {
  const client = await supervising(context)
  const home = await client.post((await follow(client, fi.customer.add)).route, inputs.homeless)
  await client.post(home.location + addingShift, dated(inputs.clash))
  const columns = parts((await client.get(dayOf(tomorrow))).body, 'th', 'class="place"').map(text)
  assert.equal(columns.at(-1), fi.schedule.elsewhere)
})

test(async function test_103_day_without_shifts_says_that_it_has_none(context) {
  const client = await supervising(context)
  assert.ok((await client.get(quiet)).body.includes(fi.schedule.none))
})

test(async function test_104_shift_on_the_schedule_does_not_show_its_cleaners(context) {
  const client = await supervising(context)
  assert.ok(!(await client.get(dayOf(tomorrow))).body.includes(aino.name))
})

test(async function test_105_address_of_a_shift_leads_the_supervisor_to_the_customer_page(context) {
  const client = await supervising(context)
  const street = first.address.slice(0, first.address.lastIndexOf(' '))
  const { route } = await follow(client, first.name)
  assert.equal(linkTo((await client.get(dayOf(tomorrow))).body, street), route)
})

test(async function test_106_cleaner_sees_a_schedule_on_the_landing_page(context) {
  const client = await signedIn(context, aino)
  assert.deepEqual(parts((await client.get('/')).body, 'h1', '').map(text), [fi.title.schedule])
})

test(async function test_107_schedule_of_a_cleaner_holds_only_their_own_shifts(context) {
  const client = await signedIn(context, aino)
  const mine = shifts.filter((shift) => shift.cleaners.includes(aino.username))
  assert.equal(upcoming((await client.get('/week')).body).length, mine.length)
})

test(async function test_108_days_of_an_absence_are_marked_on_the_week_of_the_absent_cleaner(context) {
  const client = await signedIn(context, cecilia)
  const [{ from_in_days, to_in_days }] = cecilia.absences
  assert.equal(parts((await client.get('/week')).body, 'th', 'class="off"').length, to_in_days - from_in_days + 1)
})

test(async function test_109_number_of_a_day_in_a_month_leads_to_that_day(context) {
  const client = await supervising(context)
  const [, , number] = today.split('-')
  assert.equal(linkTo((await client.get('/month')).body, number), dayOf(today))
})

test(async function test_110_crowded_day_of_a_month_shows_the_number_of_its_shifts(context) {
  const body = await crowded(await supervising(context))
  const there = shifts.filter((shift) => shift.in_days === 1).length + inputs.crowd.length
  assert.deepEqual(cells(body, 'sum'), [counted(there, fi.schedule.shifts)])
})

test(async function test_111_crowded_day_of_a_month_shows_the_number_of_its_unassigned_shifts(context) {
  const body = await crowded(await supervising(context))
  const there = open.filter((shift) => shift.in_days === 1).length + inputs.crowd.length
  assert.deepEqual(marked(body, 'span', 'open').map(text), [counted(there, fi.schedule.unassigned)])
})

test(async function test_112_days_outside_the_month_are_left_empty(context) {
  const client = await supervising(context)
  assert.equal((await client.get('/month')).body.match(outside)?.length, shown.outside)
})

test(async function test_113_schedule_of_a_year_has_a_part_for_each_month(context) {
  const client = await supervising(context)
  assert.equal(parts((await client.get('/year')).body, 'table', 'class="days"').length, months.length)
})

test(async function test_114_schedule_of_a_year_shows_every_day_of_the_year(context) {
  const client = await supervising(context)
  assert.equal((await client.get('/year')).body.match(dayLink)?.length, shown.daysOfYear)
})

test(async function test_115_name_of_a_month_in_a_year_leads_to_that_month(context) {
  const client = await supervising(context)
  const [year, month] = pathOf(today).split('/')
  const route = linkTo((await client.get('/year')).body, months[Number(month) - 1])
  assert.equal(route, ['', 'month', year, month, shown.date.slice(0, month.length)].join('/'))
})

test(async function test_116_month_in_a_year_shows_the_number_of_its_shifts(context) {
  const client = await supervising(context)
  const sums = cells((await client.get('/year')).body, 'sum')
  const [before, after] = [shifts.filter((shift) => shift.in_days < 0), shifts.filter((shift) => shift.in_days >= 0)]
  assert.deepEqual(sums, [counted(before.length, fi.schedule.shift), counted(after.length, fi.schedule.shifts)])
})

test(async function test_117_month_in_a_year_shows_the_number_of_its_unassigned_shifts(context) {
  const client = await supervising(context)
  const sums = marked((await client.get('/year')).body, 'span', 'open').map(text)
  const [before, after] = [open.filter((shift) => shift.in_days < 0), open.filter((shift) => shift.in_days >= 0)]
  assert.deepEqual(sums, [before, after].map((some) => counted(some.length, fi.schedule.unassigned)))
})

test(async function test_118_day_with_a_shift_is_marked_in_a_year(context) {
  const client = await supervising(context)
  const days = new Set(shifts.map((shift) => shift.in_days))
  assert.equal((await client.get('/year')).body.match(busy)?.length, days.size)
})

test(async function test_119_columns_of_a_month_in_a_year_are_headed_by_short_weekdays(context) {
  const client = await supervising(context)
  const heads = parts((await client.get('/year')).body, 'abbr', '').slice(0, weekdays.length - 1)
  assert.deepEqual(heads, Object.values(fi.weekday.short))
})

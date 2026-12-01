import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addWeeks, pathOf } from '../src/domain/dates.ts'
import { cells, config, setup, supervising, today } from './support/harness.ts'

const quiet = ['', 'week', pathOf(addWeeks(today, config.horizonWeeks + 1))].join('/')

test(async function test_39_week_without_shifts_shows_the_hours_from_08_to_18(context) {
  const client = await supervising(context)
  assert.deepEqual(cells((await client.get(quiet)).body, 'hour'), setup.shown.hours)
})

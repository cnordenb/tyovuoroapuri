import type { Handler } from '../app.ts'
import { monthOf, rangeOf, weekOf } from '../domain/dates.ts'
import type { Period } from '../domain/dates.ts'
import { gridOf } from '../domain/grid.ts'
import type { Slot } from '../domain/grid.ts'
import { all } from '../store.ts'

function schedule(period: Period): Handler {
  return ({ app, account, today, clock }) => {
    const range = rangeOf(period, today.date)
    const cleaner_id = account?.cleaner_id ?? null
    const shifts = all<Slot>(app.store, 'shift.during', { ...range, ...today, cleaner_id })
    const setting = { ...range, date: today.date, hour: clock.hour, fits: app.config.scheduleDayFits }
    const heading = { today, clock, week: weekOf(today.date), month: monthOf(today.date) }
    return { page: 'schedule', model: { period: { [period]: true }, ...heading, ...gridOf(period, shifts, setting) } }
  }
}

export const today = schedule('today')

export const week = schedule('week')

export const month = schedule('month')

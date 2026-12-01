import type { Context, Handler } from '../app.ts'
import { dateOf, monthOf, pathOf, periodNames, rangeOf, stepped, weekOf } from '../domain/dates.ts'
import type { Period, Range } from '../domain/dates.ts'
import { gridOf } from '../domain/grid.ts'
import type { Slot } from '../domain/grid.ts'
import { all } from '../store.ts'

type Shown = {
  period: Period
  cleaner_id: number | null
  customer_id: number | null
  root: string
  home: string
}

type Dress = (shift: Slot) => Promise<Slot>

async function dressed(shifts: Slot[], dress?: Dress): Promise<Slot[]> {
  if (!dress) return shifts
  const done: Slot[] = []
  for (const shift of shifts) done.push(await dress(shift))
  return done
}

function routeTo(root: string, period: Period, date: string): string {
  return [root, period, pathOf(date)].join('/')
}

export async function scheduleOf(context: Context, shown: Shown, dress?: Dress) {
  const { app, today, clock, params } = context
  const { period, cleaner_id, customer_id, root, home } = shown
  const chosen = Object.hasOwn(params, 'year')
  const date = chosen ? dateOf(params.year, params.month, params.day) : today.date
  if (date === undefined) return undefined
  const range = rangeOf(period, date)
  const away = range.from !== rangeOf(period, today.date).from
  const { scheduleDayFits: fits, cityPattern, scheduleFirstHour, scheduleLastHour } = app.config
  const off = cleaner_id === null ? [] : await all<Range>(app.store, 'absence.spans', { cleaner_id })
  const frame = { fits, off, city: new RegExp(cityPattern), hours: [scheduleFirstHour, scheduleLastHour] }
  const setting = { ...range, ...frame, date: today.date, hour: away ? '' : clock.hour }
  const during = await all<Slot>(app.store, 'shift.during', { ...range, ...today, cleaner_id, customer_id })
  const shifts = await dressed(during, dress)
  const [year] = range.from.split('-')
  const heading = { name: period, period: { [period]: true }, shown: date, chosen, away, year }
  const links = {
    earlier: routeTo(root, period, stepped(period, date, -1)),
    later: routeTo(root, period, stepped(period, date, 1)),
    present: home,
    marks: cleaner_id === null,
  }
  const numbers = { week: weekOf(range.from), month: monthOf(range.from) }
  return { ...heading, ...numbers, ...links, ...gridOf(period, shifts, setting) }
}

function schedule(period: Period): Handler {
  return async (context) => {
    const cleaner_id = context.account?.cleaner_id ?? null
    const model = await scheduleOf(context, { period, cleaner_id, customer_id: null, root: '', home: '/' + period })
    if (!model) return undefined
    const tabs = periodNames.map((name) => {
      const route = model.chosen ? routeTo('', name, model.shown) : '/' + name
      return { name, route, current: name === period }
    })
    return { page: 'schedule', model: { ...model, tabs } }
  }
}

export const day = schedule('day')
export const week = schedule('week')
export const month = schedule('month')
export const year = schedule('year')

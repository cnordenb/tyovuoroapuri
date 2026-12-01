import { monthOf, pathOf, rangeOf, stepped, weekFrom, weekOf, weekdayOf, weeklyDates } from './dates.ts'
import type { Period, Range } from './dates.ts'

export type Slot = {
  id: number
  date: string
  start_time: string
  end_time: string
  address: string
  cleaners_needed: number
  unassigned: boolean
}

type Setting = Range & {
  date: string
  hour: string
  fits: number
  city: RegExp
  hours: number[]
  off: Range[]
}

type Grid = { columns: object[]; rows: object[] }

const hourDigits = 2
const hoursPerDay = 24
const monday = 1
const monthsPerYear = 12
const noRoom = 0

function firstHour(slot: Slot): number {
  const [hour = 0] = slot.start_time.split(':').map(Number)
  return hour
}

function endHour(slot: Slot): number {
  const [hour = 0, minute = 0] = slot.end_time.split(':').map(Number)
  return minute > 0 ? hour + 1 : hour
}

function hoursOf(slots: Slot[], [opens = 0, closes = 0]: number[]): number[] {
  const first = Math.min(opens, ...slots.map(firstHour))
  const end = Math.max(closes, ...slots.map(endHour))
  return Array.from({ length: end - first }, (_, index) => first + index)
}

function labelOf(hour: number): string {
  return hour < hoursPerDay ? String(hour).padStart(hourDigits, '0') : ''
}

function spread<Placed extends Slot>(slots: Placed[], key: keyof Placed) {
  return slots.map((slot) => {
    const beside = slots.filter((other) => {
      return other[key] === slot[key] && firstHour(other) < endHour(slot) && firstHour(slot) < endHour(other)
    })
    return { ...slot, rows: endHour(slot) - firstHour(slot), alone: beside.length === 1 }
  })
}

function hourCell(shifts: Slot[]): object {
  const unassigned = shifts.filter((slot) => slot.unassigned).length
  return { shifts, count: shifts.length, single: shifts.length === 1, unassigned }
}

function hourRows<Placed extends Slot, Column>(
  slots: Placed[],
  columns: Column[],
  setting: Setting,
  key: keyof Placed & keyof Column,
): object[] {
  const spans = spread(slots, key)
  return hoursOf(slots, setting.hours).map((hour) => {
    const label = labelOf(hour)
    const starting = spans.filter((slot) => firstHour(slot) === hour)
    const cells = columns.map((column) => {
      return { ...column, ...hourCell(starting.filter((slot) => String(slot[key]) === String(column[key]))) }
    })
    return { hour: label, next: labelOf(hour + 1), now: label === setting.hour, cells }
  })
}

type Placed = Slot & { city: string }

function located(slot: Slot, pattern: RegExp): Placed {
  const { city = '', rest = slot.address } = pattern.exec(slot.address)?.groups ?? {}
  return { ...slot, city, address: rest }
}

function byCity(placed: Placed[], setting: Setting): Grid {
  const cities = [...new Set(placed.map((slot) => slot.city))]
  cities.sort((one, other) => Number(!one) - Number(!other) || one.localeCompare(other))
  const columns = cities.map((city) => ({ city }))
  return { columns, rows: hourRows(placed, columns, setting, 'city') }
}

function covered(ranges: Range[], date: string): boolean {
  return ranges.some((range) => range.from <= date && date <= range.to)
}

function byDay(slots: Slot[], setting: Setting): Grid {
  const columns = weekFrom(setting.from).map((date) => {
    const marks = { today: date === setting.date, off: covered(setting.off, date) }
    return { date, path: pathOf(date), weekday: weekdayOf(date), ...marks }
  })
  return { columns, rows: hourRows(slots, columns, setting, 'date') }
}

function dayCell(slots: Slot[], setting: Setting, date: string): object {
  const [, , number] = date.split('-')
  const shifts = slots.filter((slot) => slot.date === date)
  const crowded = shifts.length > setting.fits
  return {
    number,
    date,
    path: pathOf(date),
    off: covered(setting.off, date),
    outside: date < setting.from || date > setting.to,
    today: date === setting.date,
    count: crowded ? shifts.length : 0,
    unassigned: crowded ? shifts.filter((slot) => slot.unassigned).length : 0,
    shifts: crowded ? [] : shifts,
  }
}

function weekdays(setting: Setting): object[] {
  return weekFrom(rangeOf('week', setting.from).from).map((date) => ({ weekday: weekdayOf(date) }))
}

function weekRows(slots: Slot[], setting: Setting): object[] {
  const mondays = weeklyDates(monday, rangeOf('week', setting.from).from, setting.to)
  return mondays.map((first) => {
    const cells = weekFrom(first).map((date) => dayCell(slots, setting, date))
    return { week: weekOf(first), path: pathOf(first), cells }
  })
}

function byWeek(slots: Slot[], setting: Setting): Grid {
  return { columns: weekdays(setting), rows: weekRows(slots, setting) }
}

function monthCell(slots: Slot[], setting: Setting, first: string): object {
  const range = rangeOf('month', first)
  const shifts = slots.filter((slot) => range.from <= slot.date && slot.date <= range.to)
  return {
    month: monthOf(first),
    path: pathOf(first),
    count: shifts.length,
    single: shifts.length === 1,
    unassigned: shifts.filter((slot) => slot.unassigned).length,
    weeks: weekRows(shifts, { ...setting, ...range, fits: noRoom }),
  }
}

function byMonth(slots: Slot[], setting: Setting): Grid {
  const firsts = Array.from({ length: monthsPerYear }, (_, index) => stepped('month', setting.from, index))
  return { columns: weekdays(setting), rows: firsts.map((first) => monthCell(slots, setting, first)) }
}

const grids: Record<Period, (slots: Placed[], setting: Setting) => Grid> = {
  day: byCity,
  week: byDay,
  month: byWeek,
  year: byMonth,
}

export function gridOf(period: Period, slots: Slot[], setting: Setting): Grid {
  return grids[period](slots.map((slot) => located(slot, setting.city)), setting)
}

import { pathOf, rangeOf, weekFrom, weekOf, weekdayOf, weeklyDates } from './dates.ts'
import type { Period, Range } from './dates.ts'

export type Slot = {
  id: number
  date: string
  start_time: string
  end_time: string
  address: string
  unassigned: number
}

export type Setting = Range & { date: string; hour: string; fits: number; city: RegExp; hours: number[] }

type Grid = { columns: object[]; rows: object[] }

const hourDigits = 2
const monday = 1

function firstHour(slot: Slot): number {
  const [hour] = slot.start_time.split(':').map(Number)
  return hour
}

function lastHour(slot: Slot): number {
  const [hour, minute] = slot.end_time.split(':').map(Number)
  return minute > 0 ? hour : hour - 1
}

function hoursOf(slots: Slot[], always: number[]): number[] {
  const closing = always.length > 0 ? firstHour : lastHour
  const hours = [...slots.flatMap((slot) => [firstHour(slot), closing(slot)]), ...always]
  if (hours.length === 0) return []
  const first = Math.min(...hours)
  return Array.from({ length: Math.max(...hours) - first + 1 }, (_, index) => first + index)
}

function hourRows<Placed extends Slot, Column>(
  slots: Placed[],
  columns: Column[],
  setting: Setting,
  key: keyof Placed & keyof Column,
): object[] {
  return hoursOf(slots, setting.hours).map((hour) => {
    const label = String(hour).padStart(hourDigits, '0')
    const begun = slots.filter((slot) => firstHour(slot) === hour)
    const cells = columns.map((column) => {
      return { ...column, shifts: begun.filter((slot) => String(slot[key]) === String(column[key])) }
    })
    return { hour: label, now: label === setting.hour, cells }
  })
}

function located(slot: Slot, pattern: RegExp): Slot & { city: string } {
  const { city = '', rest = slot.address } = pattern.exec(slot.address)?.groups ?? {}
  return { ...slot, city, address: rest }
}

function byCity(slots: Slot[], setting: Setting): Grid {
  const placed = slots.map((slot) => located(slot, setting.city))
  const cities = [...new Set(placed.map((slot) => slot.city))]
  cities.sort((one, other) => Number(!one) - Number(!other) || one.localeCompare(other))
  const columns = cities.map((city) => ({ city }))
  return { columns, rows: hourRows(placed, columns, { ...setting, hours: [] }, 'city') }
}

function byDay(slots: Slot[], setting: Setting): Grid {
  const columns = weekFrom(setting.from).map((date) => {
    return { date, path: pathOf(date), weekday: weekdayOf(date), today: date === setting.date }
  })
  return { columns, rows: hourRows(slots, columns, setting, 'date') }
}

function dayCell(slots: Slot[], setting: Setting, date: string): object {
  const [, , number] = date.split('-')
  const shifts = slots.filter((slot) => slot.date === date)
  const crowded = shifts.length > setting.fits
  return {
    number,
    path: pathOf(date),
    outside: date < setting.from || date > setting.to,
    today: date === setting.date,
    count: crowded ? shifts.length : 0,
    unassigned: crowded ? shifts.filter((slot) => slot.unassigned).length : 0,
    shifts: crowded ? [] : shifts,
  }
}

function byWeek(slots: Slot[], setting: Setting): Grid {
  const mondays = weeklyDates(monday, rangeOf('week', setting.from).from, setting.to)
  const columns = weekFrom(mondays[0]).map((date) => ({ weekday: weekdayOf(date) }))
  const rows = mondays.map((first) => {
    const cells = weekFrom(first).map((date) => dayCell(slots, setting, date))
    return { week: weekOf(first), path: pathOf(first), cells }
  })
  return { columns, rows }
}

const grids: Record<Period, (slots: Slot[], setting: Setting) => Grid> = {
  day: byCity,
  week: byDay,
  month: byWeek,
}

export function gridOf(period: Period, slots: Slot[], setting: Setting): Grid {
  return grids[period](slots, setting)
}

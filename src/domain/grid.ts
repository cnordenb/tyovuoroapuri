import { rangeOf, weekFrom, weekOf, weekdayOf, weeklyDates } from './dates.ts'
import type { Period, Range } from './dates.ts'

export type Slot = {
  date: string
  start_time: string
  end_time: string
  customer_id: number
  name: string
  unassigned: number
}

export type Setting = Range & { date: string; hour: string; fits: number }

type Grid = { columns: object[]; rows: object[] }

type Within<Column> = (slot: Slot, column: Column, hour: number) => boolean

const hourDigits = 2
const monday = 1

function firstHour(slot: Slot): number {
  const [hour] = slot.start_time.split(':').map(Number)
  return hour
}

function endHour(slot: Slot): number {
  const [hour, minute] = slot.end_time.split(':').map(Number)
  return minute > 0 ? hour + 1 : hour
}

function hoursOf(slots: Slot[]): number[] {
  if (slots.length === 0) return []
  const first = Math.min(...slots.map(firstHour))
  const end = Math.max(...slots.map(endHour))
  return Array.from({ length: end - first }, (_, index) => first + index)
}

function hourRows<Column>(slots: Slot[], columns: Column[], setting: Setting, within: Within<Column>): object[] {
  return hoursOf(slots).map((hour) => {
    const label = String(hour).padStart(hourDigits, '0')
    const placed = (column: Column): object[] => {
      const here = slots.filter((slot) => within(slot, column, hour))
      return here.map((slot) => ({ ...slot, begins: firstHour(slot) === hour, ends: endHour(slot) === hour + 1 }))
    }
    const cells = columns.map((column) => ({ ...column, shifts: placed(column) }))
    return { hour: label, now: label === setting.hour, cells }
  })
}

function byCustomer(slots: Slot[], setting: Setting): Grid {
  const customers = new Map(slots.map(({ customer_id, name }) => [customer_id, { customer_id, name }]))
  const columns = [...customers.values()]
  const rows = hourRows(slots, columns, setting, (slot, column, hour) => {
    return slot.customer_id === column.customer_id && firstHour(slot) <= hour && hour < endHour(slot)
  })
  return { columns, rows }
}

function byDay(slots: Slot[], setting: Setting): Grid {
  const columns = weekFrom(setting.from).map((date) => {
    return { date, weekday: weekdayOf(date), today: date === setting.date }
  })
  const rows = hourRows(slots, columns, setting, (slot, column, hour) => {
    return slot.date === column.date && firstHour(slot) === hour
  })
  return { columns, rows }
}

function dayCell(slots: Slot[], setting: Setting, date: string): object {
  const [, , number] = date.split('-')
  const shifts = slots.filter((slot) => slot.date === date)
  const crowded = shifts.length > setting.fits
  return {
    number,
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
    return { week: weekOf(first), cells: weekFrom(first).map((date) => dayCell(slots, setting, date)) }
  })
  return { columns, rows }
}

const grids: Record<Period, (slots: Slot[], setting: Setting) => Grid> = {
  today: byCustomer,
  week: byDay,
  month: byWeek,
}

export function gridOf(period: Period, slots: Slot[], setting: Setting): Grid {
  return grids[period](slots, setting)
}

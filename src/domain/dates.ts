export type Moment = { date: string; time: string }

export type Clock = { hour: string; minute: string; second: string; stamp: number }

export type Range = { from: string; to: string }

const dayMilliseconds = 24 * 60 * 60 * 1000
const daysPerWeek = 7
const thursday = 4
const dateDigits = [4, 2, 2]
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
const token = /\{(\w+)\}/g

function isoDay(milliseconds: number): string {
  const [day = ''] = new Date(milliseconds).toISOString().split('T')
  return day
}

export function addDays(date: string, days: number): string {
  return isoDay(Date.parse(date) + days * dayMilliseconds)
}

export function addWeeks(date: string, weeks: number): string {
  return addDays(date, weeks * daysPerWeek)
}

export function weekdayOf(date: string): number {
  return new Date(Date.parse(date)).getUTCDay() || daysPerWeek
}

export function weekFrom(monday: string): string[] {
  return Array.from({ length: daysPerWeek }, (_, index) => addDays(monday, index))
}

export function weekOf(date: string): number {
  const middle = addDays(date, thursday - weekdayOf(date))
  const [year = 0] = middle.split('-').map(Number)
  return Math.floor((Date.parse(middle) - Date.UTC(year, 0, 1)) / dayMilliseconds / daysPerWeek) + 1
}

export function monthOf(date: string): number {
  const [, month = 0] = date.split('-').map(Number)
  return month
}

export function weeklyDates(weekday: number, from: string, to: string): string[] {
  const dates: string[] = []
  const first = addDays(from, (weekday - weekdayOf(from) + daysPerWeek) % daysPerWeek)
  for (let date = first; date <= to; date = addDays(date, daysPerWeek)) dates.push(date)
  return dates
}

function monthFrom(date: string, months: number): string {
  const [year = 0, month = 0] = date.split('-').map(Number)
  return isoDay(Date.UTC(year, month - 1 + months, 1))
}

function yearFrom(date: string, years: number): string {
  const [year = 0] = date.split('-').map(Number)
  return isoDay(Date.UTC(year + years, 0, 1))
}

export const periodNames = ['day', 'week', 'month', 'year'] as const

export type Period = (typeof periodNames)[number]

type Stepping = { range: (date: string) => Range; step: (date: string, steps: number) => string }

const periods: Record<Period, Stepping> = {
  day: {
    range: (date: string): Range => ({ from: date, to: date }),
    step: addDays,
  },
  week: {
    range: (date: string): Range => {
      const from = addDays(date, 1 - weekdayOf(date))
      return { from, to: addDays(from, daysPerWeek - 1) }
    },
    step: addWeeks,
  },
  month: {
    range: (date: string): Range => ({ from: monthFrom(date, 0), to: addDays(monthFrom(date, 1), -1) }),
    step: monthFrom,
  },
  year: {
    range: (date: string): Range => ({ from: yearFrom(date, 0), to: addDays(yearFrom(date, 1), -1) }),
    step: yearFrom,
  },
}

export function rangeOf(period: Period, date: string): Range {
  return periods[period].range(date)
}

export function stepped(period: Period, date: string, count: number): string {
  return periods[period].step(date, count)
}

export function pathOf(date: string): string {
  return date.split('-').join('/')
}

export function isDate(text: string): boolean {
  return datePattern.test(text) && !Number.isNaN(Date.parse(text)) && addDays(text, 0) === text
}

export function dateOf(...numbers: number[]): string | undefined {
  const date = numbers.map((number, index) => String(number).padStart(dateDigits[index] ?? 0, '0')).join('-')
  return isDate(date) ? date : undefined
}

export function isTime(text: string): boolean {
  return timePattern.test(text)
}

function partsOf(now: Date, timeZone: string, locale: string): Record<string, string> {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now)
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]))
}

export function momentOf(now: Date, timeZone: string, locale: string): Moment {
  const { year = '', month = '', day = '', hour = '', minute = '' } = partsOf(now, timeZone, locale)
  return { date: [year, month, day].join('-'), time: [hour, minute].join(':') }
}

export function clockOf(now: Date, timeZone: string, locale: string): Clock {
  const { hour = '', minute = '', second = '' } = partsOf(now, timeZone, locale)
  return { hour, minute, second, stamp: now.getTime() }
}

export function showDate(date: string, pattern: string, weekday = ''): string {
  const [year = '', month = '', day = ''] = date.split('-')
  const parts: Record<string, string> = { year, month, day, weekday }
  return pattern.replace(token, (whole, name: string) => parts[name] ?? whole)
}

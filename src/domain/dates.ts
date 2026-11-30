export type Moment = { date: string; time: string }

const dayMilliseconds = 24 * 60 * 60 * 1000
const daysPerWeek = 7
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

export function addDays(date: string, days: number): string {
  const [day] = new Date(Date.parse(date) + days * dayMilliseconds).toISOString().split('T')
  return day
}

export function addWeeks(date: string, weeks: number): string {
  return addDays(date, weeks * daysPerWeek)
}

export function weekdayOf(date: string): number {
  return new Date(Date.parse(date)).getUTCDay() || daysPerWeek
}

export function weeklyDates(weekday: number, from: string, to: string): string[] {
  const dates: string[] = []
  const first = addDays(from, (weekday - weekdayOf(from) + daysPerWeek) % daysPerWeek)
  for (let date = first; date <= to; date = addDays(date, daysPerWeek)) dates.push(date)
  return dates
}

export function isDate(text: string): boolean {
  return datePattern.test(text) && !Number.isNaN(Date.parse(text)) && addDays(text, 0) === text
}

export function isTime(text: string): boolean {
  return timePattern.test(text)
}

export function momentOf(now: Date, timeZone: string, locale: string): Moment {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(now)
  const part = (type: string): string => parts.find((found) => found.type === type)?.value ?? ''
  return {
    date: [part('year'), part('month'), part('day')].join('-'),
    time: [part('hour'), part('minute')].join(':'),
  }
}

export function showDate(date: string, language: string, format: Record<string, string>): string {
  return new Intl.DateTimeFormat(language, format as Intl.DateTimeFormatOptions).format(new Date(Date.parse(date)))
}

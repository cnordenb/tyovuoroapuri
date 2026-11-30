import type { Config } from '../config.ts'
import { isDate, isTime } from './dates.ts'

export type Form = URLSearchParams

type Parsed<Fields> = { [Key in keyof Fields]: Exclude<Fields[Key], undefined> }

const daysPerWeek = 7

function complete<Fields extends Record<string, unknown>>(fields: Fields): Parsed<Fields> | undefined {
  return Object.values(fields).includes(undefined) ? undefined : (fields as Parsed<Fields>)
}

export function field(form: Form, name: string): string {
  return form.get(name) ?? ''
}

function text(form: Form, name: string, limit: number): string | undefined {
  const value = field(form, name).trim()
  return value.length > 0 && value.length <= limit ? value : undefined
}

function matching(form: Form, name: string, accepts: (value: string) => boolean): string | undefined {
  const value = field(form, name)
  return accepts(value) ? value : undefined
}

export function whole(form: Form, name: string, most = Number.MAX_SAFE_INTEGER): number | undefined {
  const value = Number(field(form, name))
  return Number.isInteger(value) && value >= 1 && value <= most ? value : undefined
}

function ordered<Fields>(fields: Fields | undefined, isOrdered: (fields: Fields) => boolean): Fields | undefined {
  return fields && isOrdered(fields) ? fields : undefined
}

function slot(config: Config, form: Form) {
  return {
    start_time: matching(form, 'start_time', isTime),
    end_time: matching(form, 'end_time', isTime),
    cleaners_needed: whole(form, 'cleaners_needed', config.maxCleanersNeeded),
  }
}

export function parseCustomer(config: Config, form: Form) {
  return complete({
    name: text(form, 'name', config.maxFieldLength),
    address: text(form, 'address', config.maxFieldLength),
    contact: text(form, 'contact', config.maxFieldLength),
    customer_since: matching(form, 'customer_since', isDate),
  })
}

export function parseShift(config: Config, form: Form) {
  const shift = complete({ date: matching(form, 'date', isDate), ...slot(config, form) })
  return ordered(shift, (fields) => fields.start_time < fields.end_time)
}

export function parseRecurrence(config: Config, form: Form) {
  const recurrence = complete({
    weekday: whole(form, 'weekday', daysPerWeek),
    next_date: matching(form, 'next_date', isDate),
    until_date: field(form, 'until_date') ? matching(form, 'until_date', isDate) : null,
    ...slot(config, form),
  })
  return ordered(recurrence, (fields) => fields.start_time < fields.end_time)
}

export function parseAbsence(form: Form) {
  const absence = complete({
    from_date: matching(form, 'from_date', isDate),
    to_date: matching(form, 'to_date', isDate),
  })
  return ordered(absence, (fields) => fields.from_date <= fields.to_date)
}

export function parseCleaner(config: Config, form: Form) {
  return complete({
    name: text(form, 'name', config.maxFieldLength),
    phone: text(form, 'phone', config.maxFieldLength),
    email: text(form, 'email', config.maxFieldLength),
    username: text(form, 'username', config.maxFieldLength),
  })
}

export function parsePassword(config: Config, form: Form): string | undefined {
  return matching(form, 'password', (value) => value.length > 0 && value.length <= config.maxFieldLength)
}

export function parseNewPassword(config: Config, form: Form): string | null | undefined {
  return field(form, 'password') ? parsePassword(config, form) : null
}

export function entered(form: Form): Record<string, string> {
  return Object.fromEntries(form)
}

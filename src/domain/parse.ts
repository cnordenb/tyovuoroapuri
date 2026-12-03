import type { Config } from '../config.ts'
import { isDate, isTime } from './dates.ts'

type Form = URLSearchParams

type Parsed<Fields> = { [Key in keyof Fields]: Exclude<Fields[Key], undefined> }

function isComplete<Fields extends Record<string, unknown>>(fields: Fields): fields is Fields & Parsed<Fields> {
  return !Object.values(fields).includes(undefined)
}

export type Fault = { wrong: Record<string, boolean>; error: string }

const invalid = 'invalid'
const misordered = 'order'

function fault(names: string[], error: string): Fault {
  return { wrong: Object.fromEntries(names.map((name) => [name, true])), error }
}

export function isFault(parsed: object): parsed is Fault {
  return 'wrong' in parsed
}

function complete<Fields extends Record<string, unknown>>(fields: Fields): Parsed<Fields> | Fault {
  if (isComplete(fields)) return fields
  return fault(Object.keys(fields).filter((name) => fields[name] === undefined), invalid)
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

function texts(form: Form, name: string, limit: number): string[] | undefined {
  const values = form.getAll(name).map((value) => value.trim()).filter(Boolean)
  return values.every((value) => value.length <= limit) ? [...new Set(values)] : undefined
}

type Order<Fields> = { holds: (fields: Fields) => boolean; late: string; error: string }

function ordered<Fields extends object>(fields: Fields | Fault, order: Order<Fields>): Fields | Fault {
  if (isFault(fields)) return fields
  return order.holds(fields) ? fields : fault([order.late], order.error)
}

function slot(config: Config, form: Form) {
  return {
    start_time: matching(form, 'start_time', isTime),
    end_time: matching(form, 'end_time', isTime),
    cleaners_needed: whole(form, 'cleaners_needed', config.maxCleanersNeeded),
  }
}

function details(config: Config, form: Form) {
  return {
    name: text(form, 'name', config.maxFieldLength),
    address: text(form, 'address', config.maxFieldLength),
    contact: text(form, 'contact', config.maxFieldLength),
  }
}

export function parseNewCustomer(config: Config, form: Form) {
  return complete(details(config, form))
}

export function parseCustomer(config: Config, form: Form) {
  return complete({ ...details(config, form), customer_since: matching(form, 'customer_since', isDate) })
}

export function parseNotes(config: Config, form: Form): string | undefined {
  const notes = field(form, 'notes').trim()
  return notes.length <= config.maxNotesLength ? notes : undefined
}

const begins = {
  holds: (fields: { start_time: string; end_time: string }) => fields.start_time < fields.end_time,
  late: 'end_time',
  error: misordered,
}

const lasts = {
  holds: (fields: { from_date: string; to_date: string }) => fields.from_date <= fields.to_date,
  late: 'to_date',
  error: invalid,
}

function until(form: Form): string | null | undefined {
  return field(form, 'until_date') ? matching(form, 'until_date', isDate) : null
}

export function parseShift(config: Config, form: Form) {
  return ordered(complete({ date: matching(form, 'date', isDate), ...slot(config, form) }), begins)
}

export function parseRepeat(form: Form) {
  return complete({ weekly: field(form, 'repeat') !== '', until_date: until(form) })
}

export function parseRule(config: Config, form: Form) {
  return ordered(complete({ ...slot(config, form), until_date: until(form) }), begins)
}

export function parseAbsence(form: Form) {
  const absence = complete({
    from_date: matching(form, 'from_date', isDate),
    to_date: matching(form, 'to_date', isDate),
  })
  return ordered(absence, lasts)
}

export function parseCleaner(config: Config, form: Form) {
  return complete({
    name: text(form, 'name', config.maxFieldLength),
    phone: text(form, 'phone', config.maxFieldLength),
    email: text(form, 'email', config.maxFieldLength),
    cities: texts(form, 'city', config.maxFieldLength),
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

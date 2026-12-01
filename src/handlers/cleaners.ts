import type { Context, Handler, Outcome } from '../app.ts'
import { pathOf } from '../domain/dates.ts'
import { citiesOf, cityOf } from '../domain/listing.ts'
import type { Row } from '../domain/listing.ts'
import { entered, parseAbsence, parseCleaner, parseNewPassword, parsePassword } from '../domain/parse.ts'
import { addCleaner, changeCleaner, usernameTaken } from '../domain/roster.ts'
import { all, get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { cleanerRoute, failing, formPage, listPage, notesOf, noting, removing, toCleaner } from './outcomes.ts'
import { scheduleOf } from './schedule.ts'

const adding = { adding: true }
const absenceRoot = '/absences/new'

function placed(row: Row): Row & { cities: string[] } {
  return { ...row, cities: JSON.parse(String(row.cities)) }
}

export const cleanersPage: Handler = (context) => {
  return listPage(context, 'cleaners', all<Row>(context.app.store, 'cleaner.list').map(placed))
}

function cleanerForm(context: Context, values: Model, chosen: string[], error?: string, extra: Model = {}): Outcome {
  const { store, config } = context.app
  const pattern = new RegExp(config.cityPattern)
  const homes = all<{ address: string }>(store, 'customer.addresses').map(({ address }) => cityOf(address, pattern))
  const cities = citiesOf([{ cities: [...homes, ...chosen] }], context.language)
  const places = cities.map((name) => ({ name, chosen: chosen.includes(name) }))
  const generated = { length: config.generatedLength, sets: config.generatedSets.join(' ') }
  return formPage('cleanerform', values, error, { ...extra, ...context.params, places, generated })
}

function refused(context: Context, error: string, extra?: Model): Outcome {
  return cleanerForm(context, entered(context.form), context.form.getAll('city'), error, extra)
}

export const myShifts: Handler = ({ app, account, today }) => {
  const cleaner_id = account?.cleaner_id
  if (!cleaner_id) return undefined
  return { page: 'myshifts', model: { shifts: all(app.store, 'shift.ofCleaner', { cleaner_id, ...today }) } }
}

export const cleanerPage: Handler = (context) => {
  const { app, params, today } = context
  const cleaner_id = params.id
  const cleaner = get<Model>(app.store, 'cleaner.get', { id: cleaner_id })
  const home = cleanerRoute(cleaner_id)
  const week = scheduleOf(context, { period: 'week', cleaner_id, customer_id: null, root: home, home })
  if (!cleaner || !week) return undefined
  const absences = all(app.store, 'absence.ofCleaner', { cleaner_id, date: today.date })
  return { page: 'cleaner', model: { ...week, cleaner, absences, notes: notesOf(app, home, cleaner) } }
}

export const newCleaner: Handler = (context) => cleanerForm(context, {}, [], undefined, adding)

export const addNewCleaner: Handler = (context) => {
  const { config, store } = context.app
  const person = parseCleaner(config, context.form)
  const password = parsePassword(config, context.form)
  if (!person || password === undefined) return refused(context, 'invalid', adding)
  if (usernameTaken(store, person.username)) return refused(context, 'taken', adding)
  return toCleaner(addCleaner(config, store, person, password))
}

export const editCleaner: Handler = (context) => {
  const cleaner = get<Row>(context.app.store, 'cleaner.get', context.params)
  return cleaner && cleanerForm(context, cleaner, placed(cleaner).cities)
}

export const changeOldCleaner: Handler = (context) => {
  const { app, params, form } = context
  const { config, store } = app
  const person = parseCleaner(config, form)
  const password = parseNewPassword(config, form)
  if (!person || password === undefined) return refused(context, 'invalid')
  if (usernameTaken(store, person.username, params.id)) return refused(context, 'taken')
  changeCleaner(config, store, params.id, person, password)
  return toCleaner(params.id)
}

export const noteCleaner = noting('cleaner.get', 'cleaner.note', toCleaner)

export const removeCleaner = removing('cleaner.get', 'cleaner.remove', () => ({ go: '/cleaners' }))

function absenceView(context: Context, error?: string): Outcome | undefined {
  const { app, params } = context
  const cleaner_id = params.id
  const cleaner = get<Model>(app.store, 'cleaner.get', { id: cleaner_id })
  const root = cleanerRoute(cleaner_id) + absenceRoot
  const month = scheduleOf(context, { period: 'month', cleaner_id, customer_id: null, root, home: root })
  if (!cleaner || !month) return undefined
  return { page: 'absenceform', model: { ...month, cleaner, picking: true, error }, status: failing(error) }
}

export const newAbsence: Handler = (context) => absenceView(context)

export const addAbsence: Handler = (context) => {
  const { app, params, form } = context
  if (!get(app.store, 'cleaner.get', params)) return undefined
  const absence = parseAbsence(form)
  if (!absence) return absenceView(context, 'invalid')
  run(app.store, 'absence.add', { ...absence, cleaner_id: params.id })
  return { go: [cleanerRoute(params.id) + absenceRoot, 'month', pathOf(absence.from_date)].join('/') }
}

export const removeAbsence = removing<{ cleaner_id: number }>('absence.get', 'absence.remove', (absence) => {
  return toCleaner(absence.cleaner_id)
})

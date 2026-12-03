import type { Context, Handler, Outcome } from '../app.ts'
import { pathOf } from '../domain/dates.ts'
import { citiesOf, cityOf } from '../domain/listing.ts'
import type { Row } from '../domain/listing.ts'
import { entered, isFault, parseAbsence, parseCleaner, parseNewPassword, parsePassword } from '../domain/parse.ts'
import { addCleaner, changeCleaner, usernameTaken } from '../domain/roster.ts'
import { all, get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { cleanerRoute, failing, formPage, listPage, notesOf, noting, removing, toCleaner } from './outcomes.ts'
import { scheduleOf } from './schedule.ts'

const adding = { adding: true }
const absenceRoot = '/absences/new'
const invalid = 'invalid'

function placed(row: Row): Row & { cities: string[] } {
  return { ...row, cities: JSON.parse(String(row.cities)) }
}

export const cleanersPage: Handler = async (context) => {
  return listPage(context, 'cleaners', (await all<Row>(context.app.store, 'cleaner.list')).map(placed))
}

type Entered = { values: Model; chosen: string[]; error?: string; extra?: Model }

async function cleanerForm(context: Context, { values, chosen, error, extra }: Entered): Promise<Outcome> {
  const { store, config } = context.app
  const pattern = new RegExp(config.cityPattern)
  const addresses = await all<{ address: string }>(store, 'customer.addresses')
  const homes = addresses.map(({ address }) => cityOf(address, pattern))
  const cities = citiesOf([{ cities: [...homes, ...chosen] }], context.language)
  const places = cities.map((name) => ({ name, chosen: chosen.includes(name) }))
  const generated = { length: config.generatedLength, sets: config.generatedSets.join(' ') }
  return formPage('cleanerform', values, error, { ...extra, ...context.params, places, generated })
}

function refused(context: Context, error: string, extra?: Model): Promise<Outcome> {
  return cleanerForm(context, { values: entered(context.form), chosen: context.form.getAll('city'), error, extra })
}

function unfit(context: Context, person: object, password: unknown, extra?: Model): Promise<Outcome> {
  const wrong = { ...(isFault(person) ? person.wrong : {}), password: password === undefined }
  return refused(context, invalid, { ...extra, wrong })
}

export const myShifts: Handler = async ({ app, account, today }) => {
  const cleaner_id = account?.cleaner_id
  if (!cleaner_id) return undefined
  return { page: 'myshifts', model: { shifts: await all(app.store, 'shift.ofCleaner', { cleaner_id, ...today }) } }
}

export const cleanerPage: Handler = async (context) => {
  const { app, params, today } = context
  const cleaner_id = params.id
  const cleaner = await get<Model>(app.store, 'cleaner.get', { id: cleaner_id })
  const home = cleanerRoute(cleaner_id)
  const week = await scheduleOf(context, { period: 'week', cleaner_id, customer_id: null, root: home, home })
  if (!cleaner || !week) return undefined
  const absences = await all(app.store, 'absence.ofCleaner', { cleaner_id, date: today.date })
  return { page: 'cleaner', model: { ...week, cleaner, absences, notes: notesOf(app, home, cleaner) } }
}

export const newCleaner: Handler = (context) => cleanerForm(context, { values: {}, chosen: [], extra: adding })

export const addNewCleaner: Handler = async (context) => {
  const { app, form } = context
  const person = parseCleaner(app.config, form)
  const password = parsePassword(app.config, form)
  if (isFault(person) || password === undefined) return unfit(context, person, password, adding)
  if (await usernameTaken(app.store, person.username)) return refused(context, 'taken', adding)
  return toCleaner(await addCleaner(app, person, password))
}

export const editCleaner: Handler = async (context) => {
  const cleaner = await get<Row>(context.app.store, 'cleaner.get', context.params)
  return cleaner && cleanerForm(context, { values: cleaner, chosen: placed(cleaner).cities })
}

export const changeOldCleaner: Handler = async (context) => {
  const { app, params, form } = context
  const person = parseCleaner(app.config, form)
  const password = parseNewPassword(app.config, form)
  if (isFault(person) || password === undefined) return unfit(context, person, password)
  if (await usernameTaken(app.store, person.username, params.id)) return refused(context, 'taken')
  await changeCleaner(app, params.id, person, password)
  return toCleaner(params.id)
}

export const noteCleaner = noting('cleaner.get', 'cleaner.note', toCleaner)

export const removeCleaner = removing('cleaner.get', 'cleaner.remove', () => ({ go: '/cleaners' }))

async function absenceView(context: Context, error?: string): Promise<Outcome | undefined> {
  const { app, params } = context
  const cleaner_id = params.id
  const cleaner = await get<Model>(app.store, 'cleaner.get', { id: cleaner_id })
  const root = cleanerRoute(cleaner_id) + absenceRoot
  const month = await scheduleOf(context, { period: 'month', cleaner_id, customer_id: null, root, home: root })
  if (!cleaner || !month) return undefined
  return { page: 'absenceform', model: { ...month, cleaner, picking: true, error }, status: failing(error) }
}

export const newAbsence: Handler = (context) => absenceView(context)

export const addAbsence: Handler = async (context) => {
  const { app, params, form } = context
  if (!(await get(app.store, 'cleaner.get', params))) return undefined
  const absence = parseAbsence(form)
  if (isFault(absence)) return absenceView(context, absence.error)
  await run(app.store, 'absence.add', { ...absence, cleaner_id: params.id })
  return { go: [cleanerRoute(params.id) + absenceRoot, 'month', pathOf(absence.from_date)].join('/') }
}

export const removeAbsence = removing<{ cleaner_id: number }>('absence.get', 'absence.remove', (absence) => {
  return toCleaner(absence.cleaner_id)
})

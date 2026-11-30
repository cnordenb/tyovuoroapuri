import type { Handler } from '../app.ts'
import { entered, parseAbsence, parseCleaner, parseNewPassword, parsePassword } from '../domain/parse.ts'
import { addCleaner, changeCleaner, usernameTaken } from '../domain/roster.ts'
import { all, get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { cleanerRoute, editing, formPage, listPage, notesOf, noting, removing, toCleaner } from './outcomes.ts'
import { scheduleOf } from './schedule.ts'

const adding = { adding: true }

export const cleanersPage: Handler = (context) => {
  return listPage(context, 'cleaners', all(context.app.store, 'cleaner.list'))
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

export const newCleaner: Handler = () => formPage('cleanerform', {}, undefined, adding)

export const addNewCleaner: Handler = ({ app, form }) => {
  const { config, store } = app
  const person = parseCleaner(config, form)
  const password = parsePassword(config, form)
  if (!person || password === undefined) return formPage('cleanerform', entered(form), 'invalid', adding)
  if (usernameTaken(store, person.username)) return formPage('cleanerform', entered(form), 'taken', adding)
  return toCleaner(addCleaner(config, store, person, password))
}

export const editCleaner = editing('cleaner.get', 'cleanerform')

export const changeOldCleaner: Handler = ({ app, params, form }) => {
  const { config, store } = app
  const person = parseCleaner(config, form)
  const password = parseNewPassword(config, form)
  if (!person || password === undefined) return formPage('cleanerform', entered(form), 'invalid')
  if (usernameTaken(store, person.username, params.id)) return formPage('cleanerform', entered(form), 'taken')
  changeCleaner(config, store, params.id, person, password)
  return toCleaner(params.id)
}

export const noteCleaner = noting('cleaner.get', 'cleaner.note', toCleaner)

export const removeCleaner = removing('cleaner.get', 'cleaner.remove', () => ({ go: '/cleaners' }))

export const newAbsence: Handler = ({ app, params }) => {
  return get(app.store, 'cleaner.get', params) ? formPage('absenceform', {}) : undefined
}

export const addAbsence: Handler = ({ app, params, form }) => {
  if (!get(app.store, 'cleaner.get', params)) return undefined
  const absence = parseAbsence(form)
  if (!absence) return formPage('absenceform', entered(form), 'invalid')
  run(app.store, 'absence.add', { ...absence, cleaner_id: params.id })
  return toCleaner(params.id)
}

export const removeAbsence = removing<{ cleaner_id: number }>('absence.get', 'absence.remove', (absence) => {
  return toCleaner(absence.cleaner_id)
})

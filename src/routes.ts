import type { Handler } from './app.ts'
import * as cleaners from './handlers/cleaners.ts'
import * as customers from './handlers/customers.ts'
import * as schedule from './handlers/schedule.ts'
import * as session from './handlers/session.ts'
import * as shifts from './handlers/shifts.ts'

export type Access = 'public' | 'any' | 'supervisor'

type Route = { method: string; pattern: RegExp; names: string[]; access: Access; handler: Handler }

export type Asked = { id: number; year: number; month: number; day: number }

export const unasked: Asked = { id: 0, year: 0, month: 0, day: 0 }

type Found = { access: Access; handler: Handler; params: Asked }

const parameter = /:(\w+)/g

function route(method: string, path: string, access: Access, handler: Handler): Route {
  const names = [...path.matchAll(parameter)].map(([, name = '']) => name)
  const pattern = new RegExp('^' + path.replace(parameter, '(\\d+)') + '$')
  return { method, pattern, names, access, handler }
}

const routes: Route[] = [
  route('GET', '/signin', 'public', session.signInPage),
  route('POST', '/signin', 'public', session.signIn),
  route('POST', '/signout', 'any', session.signOut),
  route('POST', '/language', 'public', session.chooseLanguage),
  route('POST', '/theme', 'public', session.chooseTheme),
  route('GET', '/', 'any', schedule.day),
  route('GET', '/day', 'any', schedule.day),
  route('GET', '/week', 'any', schedule.week),
  route('GET', '/month', 'any', schedule.month),
  route('GET', '/year', 'any', schedule.year),
  route('GET', '/day/:year/:month/:day', 'any', schedule.day),
  route('GET', '/week/:year/:month/:day', 'any', schedule.week),
  route('GET', '/month/:year/:month/:day', 'any', schedule.month),
  route('GET', '/year/:year/:month/:day', 'any', schedule.year),
  route('GET', '/myshifts', 'any', cleaners.myShifts),
  route('GET', '/customers', 'supervisor', customers.overview),
  route('GET', '/customers/new', 'supervisor', customers.newCustomer),
  route('POST', '/customers/new', 'supervisor', customers.addCustomer),
  route('GET', '/customers/:id', 'supervisor', customers.customerPage),
  route('GET', '/customers/:id/week/:year/:month/:day', 'supervisor', customers.customerPage),
  route('POST', '/customers/:id/notes', 'supervisor', customers.noteCustomer),
  route('GET', '/customers/:id/edit', 'supervisor', customers.editCustomer),
  route('POST', '/customers/:id/edit', 'supervisor', customers.changeCustomer),
  route('POST', '/customers/:id/remove', 'supervisor', customers.removeCustomer),
  route('POST', '/customers/:id/shifts', 'supervisor', shifts.addShift),
  route('POST', '/customers/:id/regulars', 'supervisor', customers.addRegular),
  route('POST', '/regulars/:id/remove', 'supervisor', customers.removeRegular),
  route('POST', '/recurrences/:id/edit', 'supervisor', shifts.changeRule),
  route('POST', '/recurrences/:id/remove', 'supervisor', shifts.removeRecurrence),
  route('POST', '/shifts/:id/edit', 'supervisor', shifts.changeShift),
  route('POST', '/shifts/:id/remove', 'supervisor', shifts.removeShift),
  route('POST', '/shifts/:id/assign', 'supervisor', shifts.assignCleaner),
  route('GET', '/cleaners', 'supervisor', cleaners.cleanersPage),
  route('GET', '/cleaners/new', 'supervisor', cleaners.newCleaner),
  route('POST', '/cleaners/new', 'supervisor', cleaners.addNewCleaner),
  route('GET', '/cleaners/:id', 'supervisor', cleaners.cleanerPage),
  route('GET', '/cleaners/:id/week/:year/:month/:day', 'supervisor', cleaners.cleanerPage),
  route('POST', '/cleaners/:id/notes', 'supervisor', cleaners.noteCleaner),
  route('GET', '/cleaners/:id/edit', 'supervisor', cleaners.editCleaner),
  route('POST', '/cleaners/:id/edit', 'supervisor', cleaners.changeOldCleaner),
  route('POST', '/cleaners/:id/remove', 'supervisor', cleaners.removeCleaner),
  route('GET', '/cleaners/:id/absences/new', 'supervisor', cleaners.newAbsence),
  route('GET', '/cleaners/:id/absences/new/month/:year/:month/:day', 'supervisor', cleaners.newAbsence),
  route('POST', '/cleaners/:id/absences/new', 'supervisor', cleaners.addAbsence),
  route('POST', '/absences/:id/remove', 'supervisor', cleaners.removeAbsence),
]

export function match(method: string, path: string): Found | undefined {
  for (const { pattern, names, access, handler, ...candidate } of routes) {
    const values = candidate.method === method ? pattern.exec(path) : null
    if (values) {
      const named = Object.fromEntries(names.map((name, index) => [name, Number(values[index + 1])]))
      return { access, handler, params: { ...unasked, ...named } }
    }
  }
  return undefined
}

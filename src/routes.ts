import type { Handler } from './app.ts'
import * as cleaners from './handlers/cleaners.ts'
import * as customers from './handlers/customers.ts'
import * as schedule from './handlers/schedule.ts'
import * as session from './handlers/session.ts'
import * as shifts from './handlers/shifts.ts'

export type Access = 'public' | 'any' | 'supervisor'

type Route = { method: string; pattern: RegExp; names: string[]; access: Access; handler: Handler }

type Found = { access: Access; handler: Handler; params: Record<string, number> }

const parameter = /:(\w+)/g

function route(method: string, path: string, access: Access, handler: Handler): Route {
  const names = [...path.matchAll(parameter)].map(([, name]) => name)
  const pattern = new RegExp('^' + path.replace(parameter, '(\\d+)') + '$')
  return { method, pattern, names, access, handler }
}

const routes: Route[] = [
  route('GET', '/signin', 'public', session.signInPage),
  route('POST', '/signin', 'public', session.signIn),
  route('POST', '/signout', 'any', session.signOut),
  route('POST', '/language', 'public', session.chooseLanguage),
  route('POST', '/theme', 'public', session.chooseTheme),
  route('GET', '/', 'any', schedule.today),
  route('GET', '/week', 'any', schedule.week),
  route('GET', '/month', 'any', schedule.month),
  route('GET', '/myshifts', 'any', cleaners.myShifts),
  route('GET', '/customers', 'supervisor', customers.overview),
  route('GET', '/customers/new', 'supervisor', customers.newCustomer),
  route('POST', '/customers/new', 'supervisor', customers.addCustomer),
  route('GET', '/customers/:id', 'supervisor', customers.customerPage),
  route('GET', '/customers/:id/edit', 'supervisor', customers.editCustomer),
  route('POST', '/customers/:id/edit', 'supervisor', customers.changeCustomer),
  route('POST', '/customers/:id/remove', 'supervisor', customers.removeCustomer),
  route('GET', '/customers/:id/shifts/new', 'supervisor', shifts.newShift),
  route('POST', '/customers/:id/shifts/new', 'supervisor', shifts.addShift),
  route('GET', '/customers/:id/recurrences/new', 'supervisor', shifts.newRecurrence),
  route('POST', '/customers/:id/recurrences/new', 'supervisor', shifts.addRecurringShift),
  route('POST', '/recurrences/:id/remove', 'supervisor', shifts.removeRecurrence),
  route('GET', '/shifts/:id/edit', 'supervisor', shifts.editShift),
  route('POST', '/shifts/:id/edit', 'supervisor', shifts.changeShift),
  route('POST', '/shifts/:id/remove', 'supervisor', shifts.removeShift),
  route('POST', '/shifts/:id/assign', 'supervisor', shifts.assignCleaner),
  route('GET', '/cleaners', 'supervisor', cleaners.cleanersPage),
  route('GET', '/cleaners/new', 'supervisor', cleaners.newCleaner),
  route('POST', '/cleaners/new', 'supervisor', cleaners.addNewCleaner),
  route('GET', '/cleaners/:id', 'supervisor', cleaners.cleanerPage),
  route('GET', '/cleaners/:id/edit', 'supervisor', cleaners.editCleaner),
  route('POST', '/cleaners/:id/edit', 'supervisor', cleaners.changeOldCleaner),
  route('POST', '/cleaners/:id/remove', 'supervisor', cleaners.removeCleaner),
  route('GET', '/cleaners/:id/absences/new', 'supervisor', cleaners.newAbsence),
  route('POST', '/cleaners/:id/absences/new', 'supervisor', cleaners.addAbsence),
  route('POST', '/absences/:id/remove', 'supervisor', cleaners.removeAbsence),
]

export function match(method: string, path: string): Found | undefined {
  for (const { pattern, names, access, handler, ...candidate } of routes) {
    const values = candidate.method === method ? pattern.exec(path) : null
    if (values) {
      const params = Object.fromEntries(names.map((name, index) => [name, Number(values[index + 1])]))
      return { access, handler, params }
    }
  }
  return undefined
}

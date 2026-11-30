import type { App, Handler, Outcome } from '../app.ts'
import { get, run } from '../store.ts'
import type { Model } from '../template.ts'
import { status } from '../web.ts'

export function seconds(app: App): number {
  return Math.floor(app.now().getTime() / 1000)
}

export function notice(code: 'missing' | 'forbidden'): Outcome {
  return { page: 'notice', model: { code }, status: status[code] }
}

export function formPage(page: string, values: Model, error?: string, extra: Model = {}): Outcome {
  return { page, model: { values, error, ...extra }, status: error === undefined ? status.ok : status.invalid }
}

export function editing(find: string, page: string): Handler {
  return ({ app, params }) => {
    const found = get<Model>(app.store, find, params)
    return found && formPage(page, found)
  }
}

export function removing<Row>(find: string, remove: string, after: (row: Row) => Outcome): Handler {
  return ({ app, params }) => {
    const found = get<Row>(app.store, find, params)
    if (!found) return undefined
    run(app.store, remove, params)
    return after(found)
  }
}

export function toCustomer(id: number): Outcome {
  return { go: '/customers/' + id }
}

export function toCleaner(id: number): Outcome {
  return { go: '/cleaners/' + id }
}

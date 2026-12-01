import { mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { StatementSync } from 'node:sqlite'
import { readText } from './config.ts'

export type Params = Record<string, string | number | null>

export type Store = { database: DatabaseSync; statements: Map<string, StatementSync> }

const heading = /^\[([\w.]+)\]\s*$/m

export function openStore(file: string, schema: string, queries: string): Store {
  mkdirSync(dirname(file), { recursive: true })
  const database = new DatabaseSync(file)
  database.exec(readText(schema))
  const statements = new Map<string, StatementSync>()
  for (const name of readdirSync(queries)) {
    const parts = readText(join(queries, name)).split(heading).slice(1)
    for (let index = 0; index < parts.length; index += 2) {
      statements.set(parts[index], database.prepare(parts[index + 1]))
    }
  }
  return { database, statements }
}

function statement(store: Store, name: string): StatementSync {
  const found = store.statements.get(name)
  if (!found) throw new Error(name)
  return found
}

export function all<Row>(store: Store, name: string, params: Params = {}): Row[] {
  return statement(store, name).all(params) as Row[]
}

export function get<Row>(store: Store, name: string, params: Params = {}): Row | undefined {
  return statement(store, name).get(params) as Row | undefined
}

export function run(store: Store, name: string, params: Params = {}): void {
  statement(store, name).run(params)
}

export function add(store: Store, name: string, params: Params = {}): number {
  const made = get<{ id: number }>(store, name, params)
  if (!made) throw new Error(name)
  return made.id
}

export function transaction<Result>(store: Store, work: () => Result): Result {
  if (store.database.isTransaction) return work()
  run(store, 'transaction.begin')
  try {
    const result = work()
    run(store, 'transaction.commit')
    return result
  } catch (error) {
    run(store, 'transaction.rollback')
    throw error
  }
}

import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import postgres from 'postgres'
import type { TransactionSql } from 'postgres'
import { readText } from './config.ts'

export type Params = Record<string, string | number | null>

type Statement = { text: string; names: string[] }

type Link = Pick<TransactionSql, 'unsafe' | 'begin'>

export type Store = { link: Link; statements: Map<string, Statement>; inside: boolean; close: () => Promise<void> }

const heading = /^\[([\w.]+)\]\s*$/m
const named = /(?<![:\w]):([a-z_]+)/g
const mark = '$'

function numbered(source: string): Statement {
  const names: string[] = []
  const text = source.replace(named, (_whole, name: string) => {
    if (!names.includes(name)) names.push(name)
    return mark + (names.indexOf(name) + 1)
  })
  return { text, names }
}

function load(queries: string): Map<string, Statement> {
  const statements = new Map<string, Statement>()
  for (const name of readdirSync(queries)) {
    const parts = readText(join(queries, name)).split(heading).slice(1)
    for (let index = 0; index < parts.length; index += 2) statements.set(parts[index], numbered(parts[index + 1]))
  }
  return statements
}

export async function openStore(address: string, schema: string, queries: string): Promise<Store> {
  const link = postgres(address, { onnotice: false })
  await link.unsafe(readText(schema))
  const statements = load(queries)
  for (const { text } of statements.values()) await link.unsafe(text).describe()
  return { link, statements, inside: false, close: () => link.end() }
}

function send(store: Store, name: string, params: Params) {
  const found = store.statements.get(name)
  if (!found) throw new Error(name)
  const values = found.names.map((key) => params[key])
  return store.link.unsafe(found.text, values, { prepare: true })
}

export async function all<Row>(store: Store, name: string, params: Params = {}): Promise<Row[]> {
  return [...(await send(store, name, params))] as Row[]
}

export async function get<Row>(store: Store, name: string, params: Params = {}): Promise<Row | undefined> {
  const [first] = await all<Row>(store, name, params)
  return first
}

export async function run(store: Store, name: string, params: Params = {}): Promise<void> {
  await send(store, name, params)
}

export async function add(store: Store, name: string, params: Params = {}): Promise<number> {
  const made = await get<{ id: number }>(store, name, params)
  if (!made) throw new Error(name)
  return made.id
}

export function transaction<Result>(store: Store, work: (inside: Store) => Promise<Result>): Promise<Result> {
  if (store.inside) return work(store)
  return store.link.begin((link) => work({ ...store, link, inside: true })) as Promise<Result>
}

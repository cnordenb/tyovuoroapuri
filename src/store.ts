import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import postgres from 'postgres'
import type { TransactionSql } from 'postgres'
import type { Config } from './config.ts'
import { readText } from './config.ts'

type Params = Record<string, string | number | Date | null>

type Statement = { text: string; names: string[] }

type Link = Pick<TransactionSql, 'unsafe' | 'begin'>

export type Store = { link: Link; statements: Map<string, Statement>; inside: boolean; close: () => Promise<void> }

const heading = /^\[([\w.]+)\]\s*$/m
const named = /(?<![:\w]):([a-z_]+)/g
const mark = '$'
const oids = { key: 20, date: 1082, time: 1083 } as const
const minutes = 5
const same = (value: string): string => value

const types = {
  key: { to: oids.key, from: [oids.key], serialize: String, parse: Number },
  date: { to: oids.date, from: [oids.date], serialize: same, parse: same },
  time: { to: oids.time, from: [oids.time], serialize: same, parse: (value: string) => value.slice(0, minutes) },
}

function numbered(source: string): Statement {
  const names: string[] = []
  const text = source.replace(named, (_whole, name: string) => {
    if (!names.includes(name)) names.push(name)
    return mark + (names.indexOf(name) + 1)
  })
  return { text, names }
}

function sections(source: string): [string, Statement][] {
  const [, ...parts] = source.split(heading)
  return parts.flatMap((part, index) => (index % 2 === 1 ? [[parts[index - 1] ?? '', numbered(part)]] : []))
}

function load(folder: string): Map<string, Statement> {
  return new Map(readdirSync(folder).flatMap((name) => sections(readText(join(folder, name)))))
}

function connect(config: Config): Link & { end: () => Promise<void> } {
  return postgres(config.database, {
    onnotice: false,
    max: config.poolSize,
    connect_timeout: config.connectSeconds,
    connection: {
      statement_timeout: config.statementMilliseconds,
      lock_timeout: config.lockMilliseconds,
      idle_in_transaction_session_timeout: config.idleTransactionMilliseconds,
    },
    types,
  })
}

function apply(ledger: Store, folder: string, name: string): Promise<void> {
  return transaction(ledger, async (inside) => {
    await run(inside, 'ledger.wait')
    await run(inside, 'ledger.make')
    if (await get(inside, 'ledger.applied', { name })) return
    await inside.link.unsafe(readText(join(folder, name)))
    await run(inside, 'ledger.record', { name })
  })
}

async function migrate(store: Store, config: Config): Promise<void> {
  const ledger = { ...store, statements: new Map(sections(readText(config.ledger))) }
  for (const name of readdirSync(config.migrations).sort()) await apply(ledger, config.migrations, name)
}

export async function openStore(config: Config): Promise<Store> {
  const link = connect(config)
  const store = { link, statements: load(config.queries), inside: false, close: () => link.end() }
  let ready = false
  try {
    await migrate(store, config)
    for (const { text } of store.statements.values()) await link.unsafe(text).describe()
    ready = true
    return store
  } finally {
    if (!ready) await link.end()
  }
}

function given(params: Params, key: string): string | number | Date | null {
  const value = params[key]
  if (value === undefined) throw new Error(key)
  return value
}

function send<Row>(store: Store, name: string, params: Params) {
  const found = store.statements.get(name)
  if (!found) throw new Error(name)
  const values = found.names.map((key) => given(params, key))
  return store.link.unsafe<Row[]>(found.text, values, { prepare: true })
}

export async function all<Row>(store: Store, name: string, params: Params = {}): Promise<Row[]> {
  return [...(await send<Row>(store, name, params))]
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

export async function transaction<Result>(store: Store, work: (inside: Store) => Promise<Result>): Promise<Result> {
  if (store.inside) return work(store)
  let done: { result: Result } | undefined
  await store.link.begin(async (link) => {
    done = { result: await work({ ...store, link, inside: true }) }
  })
  if (!done) throw new Error(mark)
  return done.result
}

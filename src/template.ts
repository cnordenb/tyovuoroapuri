import { readdirSync } from 'node:fs'
import { join, parse } from 'node:path'
import { isRecord, readJson, readText } from './config.ts'

export type Model = Record<string, unknown>

type Show = (value: string) => string

type Speech = { translate: Show; date: Show; day: Show }

type Parts = { path: string; body: Node[]; otherwise: Node[] }

type Block = ({ kind: 'each' } & Parts) | ({ kind: 'if' } & Parts)

type Node =
  | { kind: 'text'; text: string }
  | { kind: 'value'; path: string }
  | { kind: 'date' | 'day'; path: string }
  | { kind: 'view'; name: string; what: string }
  | { kind: 't'; key: string; path: string }
  | Block

export type Views = Map<string, Node[]>

export type Locales = Map<string, Map<string, string>>

type Tools = Speech & { views: Views }

export class Safe {
  html: string

  constructor(html: string) {
    this.html = html
  }
}

const tag = /\{\{\s*([#/]?)([\w.]+)\s*([\w.]*)\s*([\w.]*)\s*\}\}/g
const unsafe = /[&<>"']/g
const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const extension = '.html'

function escape(text: string): string {
  return text.replace(unsafe, (character) => entities[character] ?? character)
}

function leaf(word: string, first: string, second: string): Node {
  if (first && word === 't') return { kind: 't', key: first, path: second }
  if (first && (word === 'date' || word === 'day')) return { kind: word, path: first }
  if (first && word === 'view') return { kind: 'view', name: first, what: second }
  return { kind: 'value', path: word }
}

function open(word: string, path: string): Block {
  if (word !== 'each' && word !== 'if') throw new Error(word)
  return { kind: word, path, body: [], otherwise: [] }
}

function compile(source: string): Node[] {
  const root: Node[] = []
  const outer: { block: Block; target: Node[] }[] = []
  let target = root
  let last = 0
  for (const match of source.matchAll(tag)) {
    const [whole, sigil, word = '', first = '', second = ''] = match
    target.push({ kind: 'text', text: source.slice(last, match.index) })
    last = match.index + whole.length
    if (sigil === '#') {
      const block = open(word, first)
      target.push(block)
      outer.push({ block, target })
      target = block.body
    } else if (sigil === '/') target = outer.pop()?.target ?? root
    else if (word === 'else') target = outer.at(-1)?.block.otherwise ?? target
    else target.push(leaf(word, first, second))
  }
  root.push({ kind: 'text', text: source.slice(last) })
  return root
}

function lookup(scopes: unknown[], path: string): unknown {
  const [head = '', ...rest] = path.split('.')
  const scope = scopes.find((candidate) => isRecord(candidate) && head in candidate)
  const start = isRecord(scope) ? scope[head] : undefined
  return rest.reduce((value, key) => (isRecord(value) ? value[key] : undefined), start)
}

function show(value: unknown): string {
  if (value instanceof Safe) return value.html
  return value === undefined || value === null ? '' : escape(String(value))
}

function holds(value: unknown): boolean {
  return Array.isArray(value) ? value.length > 0 : Boolean(value)
}

function keyOf(node: { key: string; path: string }, scopes: unknown[]): string {
  return node.path ? [node.key, lookup(scopes, node.path)].join('.') : node.key
}

function framed(what: string, scopes: unknown[]): unknown[] {
  return what ? [lookup(scopes, what), { what }, ...scopes] : scopes
}

function renderBlock(node: Block, scopes: unknown[], tools: Tools): string {
  const value = lookup(scopes, node.path)
  if (node.kind === 'if') return render(holds(value) ? node.body : node.otherwise, scopes, tools)
  const items = Array.isArray(value) ? value : []
  return items.map((item) => render(node.body, [item, ...scopes], tools)).join('')
}

function renderNode(node: Node, scopes: unknown[], tools: Tools): string {
  if (node.kind === 'text') return node.text
  if (node.kind === 't') return escape(tools.translate(keyOf(node, scopes)))
  if (node.kind === 'view') return render(view(tools.views, node.name), framed(node.what, scopes), tools)
  if (node.kind === 'value') return show(lookup(scopes, node.path))
  if (node.kind === 'each' || node.kind === 'if') return renderBlock(node, scopes, tools)
  return escape(tools[node.kind](String(lookup(scopes, node.path))))
}

function render(nodes: Node[], scopes: unknown[], tools: Tools): string {
  return nodes.map((node) => renderNode(node, scopes, tools)).join('')
}

function view(views: Views, name: string): Node[] {
  const found = views.get(name)
  if (!found) throw new Error(name)
  return found
}

export function renderPage(views: Views, page: string, model: Model, speech: Speech): string {
  const tools = { ...speech, views }
  const body = new Safe(render(view(views, page), [model], tools))
  return render(view(views, 'layout'), [{ ...model, page, body }], tools)
}

export function loadViews(folder: string): Views {
  const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith(extension))
  return new Map(files.map((file) => [parse(file).name, compile(readText(join(folder, file)))]))
}

function flatten(value: unknown, prefix: string[] = []): [string, string][] {
  if (!isRecord(value)) return [[prefix.join('.'), String(value)]]
  return Object.entries(value).flatMap(([key, inner]) => flatten(inner, [...prefix, key]))
}

export function loadLocales(folder: string, languages: string[]): Locales {
  return new Map(languages.map((code) => [code, new Map(flatten(readJson(join(folder, code + '.json'))))]))
}

export function translate(locales: Locales, language: string, key: string): string {
  const text = locales.get(language)?.get(key)
  if (text === undefined) throw new Error(key)
  return text
}

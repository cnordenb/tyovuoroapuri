export type Row = Record<string, unknown>

const gap = /\s+/
const line = '\n'

export function found<Item extends Row>(rows: Item[], fields: string[], search: string, language: string): Item[] {
  const words = search.toLocaleLowerCase(language).split(gap).filter(Boolean)
  return rows.filter((row) => {
    const text = fields.map((field) => row[field]).join(line).toLocaleLowerCase(language)
    return words.every((word) => text.includes(word))
  })
}

export type Page<Item> = { rows: Item[]; page: number; pages: number }

export function paged<Item>(rows: Item[], size: number, asked: number): Page<Item> {
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const page = Math.min(asked, pages)
  return { rows: rows.slice((page - 1) * size, page * size), page, pages }
}

export function cityOf(address: string, pattern: RegExp): string {
  return pattern.exec(address)?.groups?.city ?? ''
}

function served(row: Row): string[] {
  return Array.isArray(row.cities) ? row.cities.filter(Boolean) : []
}

export function citiesOf(rows: Row[], language: string): string[] {
  return [...new Set(rows.flatMap(served))].sort(new Intl.Collator(language).compare)
}

export function within<Item extends Row>(rows: Item[], city: string): Item[] {
  return city ? rows.filter((row) => served(row).includes(city)) : rows
}

const backwards = -1

function order(collator: Intl.Collator, one: unknown, other: unknown): number {
  if (typeof one === 'number' && typeof other === 'number') return one - other
  return collator.compare(String(one), String(other))
}

export function sorted<Item extends Row>(rows: Item[], key: string, falling: boolean, language: string): Item[] {
  const collator = new Intl.Collator(language)
  const turn = falling ? backwards : 1
  return [...rows].sort((one, other) => {
    const blank = Number(one[key] === null) - Number(other[key] === null)
    return blank || turn * order(collator, one[key], other[key])
  })
}

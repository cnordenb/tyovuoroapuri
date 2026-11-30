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

export function cityOf(address: string, pattern: RegExp): string {
  return pattern.exec(address)?.groups?.city ?? ''
}

export function citiesOf(rows: Row[], language: string): string[] {
  const cities = rows.map((row) => row.city).filter((city): city is string => typeof city === 'string' && city !== '')
  return [...new Set(cities)].sort(new Intl.Collator(language).compare)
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

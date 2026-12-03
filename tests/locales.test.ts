import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { readText } from '../src/config.ts'
import { loadLocales } from '../src/template.ts'
import { config } from './support/harness.ts'

const [primary, second, third] = Object.keys(config.languages)
const locales = loadLocales(config.locales, [primary, second, third])
const used = /\{\{\s*t\s+([\w.]+)\s*([\w.]*)\s*\}\}/g
const placeholder = /\{\{[^}]*\}\}/g
const markup = /<[^>]*>/g
const letter = /\p{L}/u

function keys(language: string): string[] {
  return [...(locales.get(language)?.keys() ?? [])].sort()
}

function views(): string[] {
  const files = readdirSync(config.views, { recursive: true, encoding: 'utf8' })
  return files.filter((file) => file.includes('.')).map((file) => join(config.views, file))
}

function known(key: string, varies: string): boolean {
  return varies ? keys(primary).some((candidate) => candidate.startsWith(key + '.')) : keys(primary).includes(key)
}

test(function test_032_second_language_has_every_key_of_the_primary() {
  assert.deepEqual(keys(second), keys(primary))
})

test(function test_033_third_language_has_every_key_of_the_primary() {
  assert.deepEqual(keys(third), keys(primary))
})

test(function test_034_every_text_key_of_the_views_is_in_the_primary_language() {
  const wanted = views().flatMap((file) => [...readText(file).matchAll(used)])
  assert.deepEqual(wanted.filter(([, key, varies]) => !known(key, varies)).map(([, key]) => key), [])
})

test(function test_035_no_view_holds_text_of_its_own() {
  const bare = (file: string): string => readText(file).replace(placeholder, '').replace(markup, '')
  assert.deepEqual(views().filter((file) => letter.test(bare(file))), [])
})

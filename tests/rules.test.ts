import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { extname, join } from 'node:path'
import { test } from 'node:test'
import ts from 'typescript'
import { readText } from '../src/config.ts'
import { setup } from './support/harness.ts'

const { rules } = setup
const words = /\S\s+\S|[^\x00-\x7f]/

function files(folders: string[], extension: string): string[] {
  const found = folders.flatMap((folder) => {
    return readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((file) => join(folder, file))
  })
  return found.filter((file) => extname(file) === extension)
}

function nodes(file: string): { source: ts.SourceFile; all: ts.Node[] } {
  const source = ts.createSourceFile(file, readText(file), ts.ScriptTarget.Latest, true)
  const all: ts.Node[] = []
  const visit = (node: ts.Node): void => {
    all.push(node)
    node.getChildren(source).forEach(visit)
  }
  visit(source)
  return { source, all }
}

function commented(file: string): boolean {
  const { source, all } = nodes(file)
  return all.some((node) => {
    const leading = ts.getLeadingCommentRanges(source.text, node.getFullStart()) ?? []
    const trailing = ts.getTrailingCommentRanges(source.text, node.getEnd()) ?? []
    return leading.length + trailing.length > 0
  })
}

function longest(file: string): number {
  const { source, all } = nodes(file)
  const line = (position: number): number => source.getLineAndCharacterOfPosition(position).line
  const spans = all.filter(ts.isFunctionLike).map((node) => line(node.getEnd()) - line(node.getStart(source)) + 1)
  return Math.max(0, ...spans)
}

function worded(file: string): boolean {
  const { all } = nodes(file)
  return all.some((node) => (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) && words.test(node.text))
}

test(function test_40_no_code_file_holds_a_comment() {
  const marked = Object.entries(rules.commentMarks).flatMap(([extension, mark]) => {
    return files(rules.codeFolders, extension).filter((file) => readText(file).includes(mark))
  })
  assert.deepEqual([...marked, ...files(rules.scriptFolders, rules.scriptExtension).filter(commented)], [])
})

test(function test_41_no_function_is_longer_than_the_rules_allow() {
  const scripts = files(rules.scriptFolders, rules.scriptExtension)
  assert.deepEqual(scripts.filter((file) => longest(file) > rules.functionLines), [])
})

test(function test_42_no_text_stands_in_the_code() {
  assert.deepEqual(files(rules.scriptFolders, rules.scriptExtension).filter(worded), [])
})

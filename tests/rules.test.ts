import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { test } from 'node:test'
import ts from 'typescript'
import pack from '../package.json' with { type: 'json' }
import { readText } from '../src/config.ts'
import { config, setup, start } from './support/harness.ts'

const { rules } = setup
const words = /\S\s+\S|[^\x00-\x7f]/
const loose = /SELECT\s+\*|\w\.\*|\bNOT\s+IN\b|=\s*NULL\b|\bOFFSET\b/i
const exact = /^\d+\.\d+\.\d+$/
const sqlExtension = '.sql'
const then = 'then'
const handler = 'catch'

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

function stated(file: string, node: ts.Node): boolean {
  const allowed = rules.statementFiles.some((listed) => resolve(listed) === resolve(file))
  return allowed && ts.findAncestor(node, ts.isTaggedTemplateExpression) !== undefined
}

function worded(file: string): boolean {
  const texted = (node: ts.Node): boolean => {
    return (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) && words.test(node.text)
  }
  return nodes(file).all.some((node) => texted(node) && !stated(file, node))
}

test(function test_367_no_code_file_holds_a_comment() {
  const marked = Object.entries(rules.commentMarks).flatMap(([extension, mark]) => {
    return files(rules.codeFolders, extension).filter((file) => readText(file).includes(mark))
  })
  assert.deepEqual([...marked, ...files(rules.scriptFolders, rules.scriptExtension).filter(commented)], [])
})

test(function test_368_no_function_is_longer_than_the_rules_allow() {
  const scripts = files(rules.scriptFolders, rules.scriptExtension)
  assert.deepEqual(scripts.filter((file) => longest(file) > rules.functionLines), [])
})

test(function test_369_no_text_stands_in_the_code() {
  assert.deepEqual(files(rules.scriptFolders, rules.scriptExtension).filter(worded), [])
})

function silenced(file: string): boolean {
  return nodes(file).all.some((node) => {
    const asserted = ts.isAsExpression(node) && !ts.isConstTypeReference(node.type)
    return asserted || ts.isNonNullExpression(node) || node.kind === ts.SyntaxKind.AnyKeyword
  })
}

function throwsOther(file: string): boolean {
  return nodes(file).all.some((node) => ts.isThrowStatement(node) && !ts.isNewExpression(node.expression))
}

function swallows(file: string): boolean {
  return nodes(file).all.some((node) => ts.isCatchClause(node) && node.block.statements.length === 0)
}

function checked(): ts.Program {
  const read = ts.readConfigFile(rules.project, ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, dirname(rules.project))
  return ts.createProgram(parsed.fileNames, parsed.options)
}

function within(source: ts.SourceFile): ts.Node[] {
  const all: ts.Node[] = []
  const visit = (node: ts.Node): void => {
    all.push(node)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return all
}

function thenable(checker: ts.TypeChecker, type: ts.Type): boolean {
  const parts = type.isUnion() ? type.types : [type]
  return parts.some((part) => checker.getPropertyOfType(part, then) !== undefined)
}

function kept(node: ts.Expression): boolean {
  if (!ts.isBinaryExpression(node)) return false
  const { kind } = node.operatorToken
  return kind >= ts.SyntaxKind.FirstAssignment && kind <= ts.SyntaxKind.LastAssignment
}

function handled(node: ts.Expression): boolean {
  if (kept(node)) return true
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) return node.expression.text === rules.registrar
  if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return false
  const { text } = node.expression.name
  return text === handler || (text === then && node.arguments.length > 1)
}

function unheard(checker: ts.TypeChecker, node: ts.Node): boolean {
  if (!ts.isArrowFunction(node) && !ts.isFunctionExpression(node)) return false
  const wanted = checker.getContextualType(node)?.getCallSignatures() ?? []
  const made = checker.getTypeAtLocation(node).getCallSignatures()
  const lost = wanted.some((signature) => (signature.getReturnType().flags & ts.TypeFlags.Void) !== 0)
  return lost && made.some((signature) => thenable(checker, signature.getReturnType()))
}

function adrift(checker: ts.TypeChecker, node: ts.Node): boolean {
  if (ts.isVoidExpression(node)) return thenable(checker, checker.getTypeAtLocation(node.expression))
  if (!ts.isExpressionStatement(node)) return unheard(checker, node)
  return thenable(checker, checker.getTypeAtLocation(node.expression)) && !handled(node.expression)
}

function drifting(): string[] {
  const program = checked()
  const checker = program.getTypeChecker()
  const own = program.getSourceFiles().filter((source) => {
    return !source.isDeclarationFile && !source.fileName.includes(rules.outside)
  })
  return own.flatMap((source) => {
    const lost = within(source).filter((node) => adrift(checker, node))
    return lost.map((node) => [source.fileName, source.getLineAndCharacterOfPosition(node.getStart()).line + 1].join())
  })
}

test(async function test_370_every_table_has_a_primary_key(context) {
  assert.deepEqual(await (await start(context)).ask(rules.unkeyed), [])
})

test(async function test_371_every_foreign_key_column_starts_an_index(context) {
  assert.deepEqual(await (await start(context)).ask(rules.unindexed), [])
})

test(async function test_372_every_column_has_the_type_made_for_its_value(context) {
  assert.deepEqual(await (await start(context)).ask(rules.mistyped), [])
})

test(async function test_373_migration_is_applied_only_once(context) {
  const client = await start(context)
  await client.restart()
  assert.deepEqual(await client.ask(rules.applied), readdirSync(config.migrations).sort())
})

test(function test_374_no_query_uses_a_form_the_rules_forbid() {
  assert.deepEqual(files(rules.queryFolders, sqlExtension).filter((file) => loose.test(readText(file))), [])
})

test(async function test_375_every_wait_on_the_database_has_a_limit(context) {
  assert.deepEqual(await (await start(context)).ask(rules.unbounded), [])
})

test(function test_376_every_dependency_is_pinned_to_an_exact_version() {
  const versions = Object.entries({ ...pack.dependencies, ...pack.devDependencies })
  assert.deepEqual(versions.filter(([, version]) => !exact.test(version)), [])
})

test(function test_377_no_code_silences_the_compiler() {
  assert.deepEqual(files(rules.scriptFolders, rules.scriptExtension).filter(silenced), [])
})

test(function test_378_no_promise_is_left_adrift() {
  assert.deepEqual(drifting(), [])
})

test(function test_379_only_errors_are_thrown() {
  assert.deepEqual(files(rules.scriptFolders, rules.scriptExtension).filter(throwsOther), [])
})

test(function test_380_no_catch_is_empty() {
  assert.deepEqual(files(rules.scriptFolders, rules.scriptExtension).filter(swallows), [])
})

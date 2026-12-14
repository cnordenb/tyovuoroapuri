import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { format } from 'node:util'
import ts from 'typescript'
import settings from './check-sql.json' with { type: 'json' }

type Kind = 'built' | 'unknown' | 'dynamic'

type Finding = { file: string; line: number; kind: Kind }

type Call = { node: ts.CallExpression | ts.TaggedTemplateExpression; made: ts.Signature['declaration'] }

const { texts } = settings
const senders: Record<string, number | undefined> = settings.senders
const heading = /^\[[\w.]+\]/gm
const dynamic = /\bEXECUTE\b(?!\s+(?:FUNCTION|PROCEDURE)\b)/gi
const newline = '\n'
const slash = '/'
const hash = '#'
const gap = '  '
const git = 'git'
const encoding = 'utf8'

process.chdir(join(import.meta.dirname, '..', '..'))

const tracked = execFileSync(git, settings.list, { encoding }).split(newline).filter((file) => existsSync(file))
const scripts = tracked.filter((file) => settings.scripts.includes(extname(file)))
const read = ts.readConfigFile(settings.project, ts.sys.readFile)
const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, dirname(settings.project))
const program = ts.createProgram(scripts, { ...parsed.options, allowJs: true })
const checker = program.getTypeChecker()
const all: ts.Node[] = []
const visited = new Set<ts.Node>()
const written = new Set<ts.Node>()
const rows = new Map<string, [number, number]>()

function visit(node: ts.Node): void {
  all.push(node)
  ts.forEachChild(node, visit)
}

function nameOf(source: ts.SourceFile): string {
  return relative(process.cwd(), resolve(source.fileName)).split(sep).join(slash)
}

function trusted(node: ts.Node): boolean {
  const within = ts.findAncestor(node, ts.isFunctionDeclaration)
  return settings.trusted.includes([nameOf(node.getSourceFile()), within?.name?.text].join(hash))
}

function declarations(node: ts.Node): ts.Declaration[] {
  const found = checker.getSymbolAtLocation(node)
  const symbol = found && found.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(found) : found
  return symbol?.declarations ?? []
}

function traced(node: ts.Node, from: ts.Declaration[]): ts.Node[] {
  return from.length > 0 ? from.flatMap(origin) : [node]
}

function whole(node: ts.Node): ts.Node[] {
  written.add(node)
  return []
}

function kept(node: ts.Node): ts.Node[] {
  if (ts.isParenthesizedExpression(node)) return kept(node.expression)
  if (ts.isStringLiteralLike(node)) return whole(node)
  if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) return []
  if (ts.isCallExpression(node)) return declarations(node.expression).some(trusted) ? [] : [node]
  if (ts.isIdentifier(node)) return traced(node, declarations(node))
  if (ts.isPropertyAccessExpression(node)) return traced(node, declarations(node.name))
  return [node]
}

function constant(variable: ts.VariableDeclaration): ts.Node[] {
  const fixed = (ts.getCombinedNodeFlags(variable) & ts.NodeFlags.Const) !== 0
  return fixed && variable.initializer ? kept(variable.initializer) : [variable]
}

function unpacked(element: ts.BindingElement): ts.Node[] {
  const name = (element.propertyName ?? element.name).getText()
  const member = checker.getTypeAtLocation(element.parent).getProperty(name)
  return traced(element, member?.declarations ?? [])
}

function shorthand(member: ts.ShorthandPropertyAssignment): ts.Node[] {
  return traced(member, checker.getShorthandAssignmentValueSymbol(member)?.declarations ?? [])
}

function targets(made: ts.SignatureDeclaration): Set<ts.Node> {
  const inline = ts.isArrowFunction(made) || ts.isFunctionExpression(made)
  const wanted = inline ? (checker.getContextualType(made)?.getCallSignatures() ?? []) : []
  return new Set([made, ...wanted.flatMap((signature) => signature.declaration ?? [])])
}

function callers(parameter: ts.ParameterDeclaration): ts.Node[] {
  const made = parameter.parent
  if (!ts.isIdentifier(parameter.name) || parameter.dotDotDotToken || ts.isJSDocSignature(made)) return [parameter]
  const place = made.parameters.indexOf(parameter)
  const wanted = targets(made)
  const given = calls.flatMap(({ node, made: callee }) => {
    return ts.isCallExpression(node) && callee && wanted.has(callee) ? [node.arguments[place]] : []
  })
  if (given.length === 0) return [parameter]
  const fallback = parameter.initializer ? kept(parameter.initializer) : []
  return [...fallback, ...given.flatMap((argument) => (argument ? kept(argument) : []))]
}

function names(node: ts.Node, field: ts.Declaration): boolean {
  return ts.isPropertyAccessExpression(node) && declarations(node.name).includes(field)
}

function sets(node: ts.Node, field: ts.Declaration): boolean {
  if (!ts.isPropertyAssignment(node) && !ts.isShorthandPropertyAssignment(node)) return false
  const wanted = checker.getContextualType(node.parent)?.getProperty(node.name.getText())
  return wanted?.declarations?.includes(field) ?? false
}

function assigned(node: ts.Node, field: ts.Declaration): ts.Node[] {
  if (!ts.isBinaryExpression(node) || !names(node.left, field)) return []
  const { kind } = node.operatorToken
  if (kind === ts.SyntaxKind.EqualsToken) return kept(node.right)
  return kind >= ts.SyntaxKind.FirstAssignment && kind <= ts.SyntaxKind.LastAssignment ? [node] : []
}

function writers(field: ts.Declaration): ts.Node[] {
  return all.flatMap((node) => {
    if (trusted(node)) return []
    return sets(node, field) ? origin(node) : assigned(node, field)
  })
}

function origin(declaration: ts.Node): ts.Node[] {
  if (visited.has(declaration) || trusted(declaration)) return []
  visited.add(declaration)
  if (ts.isVariableDeclaration(declaration)) return constant(declaration)
  if (ts.isParameter(declaration)) return callers(declaration)
  if (ts.isBindingElement(declaration)) return unpacked(declaration)
  if (ts.isPropertyAssignment(declaration)) return kept(declaration.initializer)
  if (ts.isShorthandPropertyAssignment(declaration)) return shorthand(declaration)
  if (ts.isPropertySignature(declaration)) return writers(declaration)
  return [declaration]
}

function found(node: ts.Node, kind: Kind): Finding {
  const source = node.getSourceFile()
  const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
  return { file: nameOf(source), line: line + 1, kind }
}

function sent({ node, made }: Call): Finding[] {
  if (ts.isTaggedTemplateExpression(node)) {
    written.add(node)
    return []
  }
  const name = ts.getNameOfDeclaration(made)?.getText() ?? ''
  if (settings.harmless.includes(name)) return []
  const place = senders[name]
  if (place === undefined) return [found(node, 'unknown')]
  const given = node.arguments[place]
  return given ? kept(given).map((built) => found(built, 'built')) : []
}

function called(node: ts.Node): Call[] {
  if (!ts.isCallExpression(node) && !ts.isTaggedTemplateExpression(node)) return []
  return [{ node, made: checker.getResolvedSignature(node)?.declaration }]
}

function stated(file: string): Finding[] {
  const text = readFileSync(file, encoding)
  const findings = [...text.matchAll(dynamic)].map((match): Finding => {
    const line = text.slice(0, match.index).split(newline).length
    return { file, line, kind: 'dynamic' }
  })
  tally(file, [...text.matchAll(heading)].length || 1, findings.length)
  return findings
}

function tally(file: string, queries: number, wrong: number): void {
  const [had = 0, bad = 0] = rows.get(file) ?? []
  rows.set(file, [had + queries, bad + wrong])
}

function drawn(listed: [string, [number, number]][], sums: number[]): string[] {
  const table = [[texts.file, texts.queries, texts.wrong], ...listed.map(([file, counts]) => [file, ...counts])]
  const width = Math.max(...table.map(([file]) => String(file).length))
  return [...table, [texts.total, ...sums]].map(([file, queries, wrong]) => {
    const counts = [String(queries).padStart(texts.queries.length), String(wrong).padStart(texts.wrong.length)]
    return [String(file).padEnd(width), ...counts].join(gap)
  })
}

for (const file of scripts) {
  const source = program.getSourceFile(file)
  if (source) visit(source)
}

const calls = all.flatMap(called)
const driven = calls.filter(({ made }) => made?.getSourceFile().fileName.includes(settings.driver))
const stored = tracked.filter((file) => extname(file) === settings.statements).flatMap(stated)
const sending = driven.flatMap(sent)
const findings = [...stored, ...sending]

for (const node of written) tally(nameOf(node.getSourceFile()), 1, 0)
for (const finding of sending) tally(finding.file, 1, 1)
for (const { file, line, kind } of findings) console.log(format(texts.fail, file, line, texts[kind]))

const listed = [...rows].sort(([one], [other]) => (one < other ? -1 : 1))
const [sum, bad] = listed.reduce(([all, wrong], [, counts]) => [all + counts[0], wrong + counts[1]], [0, 0])

console.log(drawn(listed, [sum, bad]).join(newline))
console.log(format(texts.verdict, bad, sum, bad > 0 ? texts.bad : texts.good))
if (bad > 0) process.exitCode = 1

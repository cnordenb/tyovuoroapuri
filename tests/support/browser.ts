import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { env } from 'node:process'
import { createInterface } from 'node:readline'
import { after } from 'node:test'
import type { TestContext } from 'node:test'
import { setTimeout as pause } from 'node:timers/promises'
import { format, isDeepStrictEqual } from 'node:util'
import { isRecord, readText } from '../../src/config.ts'
import { setup, signIn, start } from './harness.ts'
import type { Client } from './harness.ts'

const { browser } = setup
const listening = new RegExp(browser.listening)

type Waiting = { resolve: (result: unknown) => void; reject: (error: Error) => void }

type Heard = (message: Record<string, unknown>) => void

type Wire = {
  send: (method: string, params?: object, sessionId?: string) => Promise<unknown>
  heard: (method: string, sessionId: string) => Promise<void>
  close: () => void
}

type Running = { wire: Wire; child: ChildProcess; profile: string }

type Size = { width: number; height: number }

export type Tab = {
  client: Client
  go: (route: string) => Promise<void>
  ask: (probe: string, ...given: unknown[]) => Promise<unknown>
  until: (wanted: unknown, probe: string, ...given: unknown[]) => Promise<unknown>
  click: (selector: string) => Promise<void>
  follow: (selector: string) => Promise<void>
  drag: (from: string, to: string) => Promise<void>
  grab: (from: string, to: string) => Promise<void>
  drop: (at: string) => Promise<void>
  type: (selector: string, text: string) => Promise<void>
  dress: (name: string, value: string) => Promise<void>
  press: (key: keyof typeof browser.keys) => Promise<void>
  prefer: (scheme: string) => Promise<void>
  parts: () => Promise<Part[]>
}

export type Part = { role: string; name: string }

function dig(value: unknown, ...keys: string[]): unknown {
  return keys.reduce((inner, key) => (isRecord(inner) ? inner[key] : undefined), value)
}

function settle(waiting: Map<number, Waiting>, message: Record<string, unknown>): boolean {
  const id = Number(message.id)
  const pending = waiting.get(id)
  if (!pending) return false
  waiting.delete(id)
  if (message.error) pending.reject(new Error(String(dig(message.error, 'message'))))
  else pending.resolve(message.result)
  return true
}

async function connect(url: string): Promise<Wire> {
  const socket = new WebSocket(url)
  await once(socket, 'open')
  const waiting = new Map<number, Waiting>()
  const listeners = new Set<Heard>()
  let last = 0
  socket.addEventListener('message', (event) => {
    const message: unknown = JSON.parse(String(event.data))
    if (isRecord(message) && !settle(waiting, message)) listeners.forEach((listener) => listener(message))
  })
  return {
    send: (method, params = {}, sessionId) => {
      last += 1
      const id = last
      socket.send(JSON.stringify({ id, method, params, sessionId }))
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          waiting.delete(id)
          reject(new Error(method))
        }, browser.answer)
        const answered = (result: unknown): void => {
          clearTimeout(timer)
          resolve(result)
        }
        const failed = (error: Error): void => {
          clearTimeout(timer)
          reject(error)
        }
        waiting.set(id, { resolve: answered, reject: failed })
      })
    },
    heard: (method, sessionId) => {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(method)), browser.patience)
        const listener: Heard = (message) => {
          if (message.method !== method || message.sessionId !== sessionId) return
          clearTimeout(timer)
          listeners.delete(listener)
          resolve()
        }
        listeners.add(listener)
      })
    },
    close: () => socket.close(),
  }
}

function program(): string {
  const found = [env[browser.variable] ?? '', ...browser.paths].find((path) => path && existsSync(path))
  if (!found) throw new Error(browser.missing)
  return found
}

async function launch(): Promise<Running> {
  const profile = mkdtempSync(join(tmpdir(), browser.prefix))
  const child = spawn(program(), [...browser.flags, format(browser.profile, profile)])
  for await (const line of createInterface(child.stderr)) {
    const [, url] = listening.exec(line) ?? []
    if (url) return { wire: await connect(url), child, profile }
  }
  throw new Error(browser.missing)
}

let running: Promise<Running> | undefined

after(async () => {
  if (!running) return
  const { wire, child, profile } = await running
  const gone = once(child, 'exit').then(() => true)
  await wire.send('Browser.close').catch(() => child.kill())
  const ended = await Promise.race([gone, pause(browser.answer, false, { ref: false })])
  if (!ended) child.kill('SIGKILL')
  wire.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: browser.retries, retryDelay: browser.step })
})

async function opened(size: Size): Promise<{ wire: Wire; sessionId: string; close: () => Promise<unknown> }> {
  running ??= launch()
  const { wire } = await running
  const browserContextId = dig(await wire.send('Target.createBrowserContext'), 'browserContextId')
  const made = await wire.send('Target.createTarget', { url: browser.blank, browserContextId, ...size })
  const attached = await wire.send('Target.attachToTarget', { targetId: dig(made, 'targetId'), flatten: true })
  const close = (): Promise<unknown> => wire.send('Target.disposeBrowserContext', { browserContextId })
  return { wire, sessionId: String(dig(attached, 'sessionId')), close }
}

function expression(probe: string, given: unknown[]): string {
  return [browser.probesName, '.', probe, '(', given.map((each) => JSON.stringify(each)).join(), ')'].join('')
}

type Session = { wire: Wire; sessionId: string; client: Client }

function command({ wire, sessionId }: Session, method: string, params: object = {}): Promise<unknown> {
  return wire.send(method, params, sessionId)
}

async function ask(session: Session, probe: string, given: unknown[]): Promise<unknown> {
  const options = { expression: expression(probe, given), awaitPromise: true, returnByValue: true }
  const answer = await command(session, 'Runtime.evaluate', options)
  if (dig(answer, 'exceptionDetails')) throw new Error(String(dig(answer, 'result', 'description')))
  return dig(answer, 'result', 'value')
}

async function loading(session: Session, act: () => Promise<unknown>): Promise<void> {
  const loaded = session.wire.heard('Page.loadEventFired', session.sessionId)
  await act()
  await loaded
}

async function mouse(session: Session, type: string, selector: string): Promise<void> {
  const at = await ask(session, 'centre', [selector])
  const [x, y] = Array.isArray(at) ? at : []
  await command(session, 'Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1 })
}

async function click(session: Session, selector: string): Promise<void> {
  await mouse(session, 'mousePressed', selector)
  await mouse(session, 'mouseReleased', selector)
}

async function grab(session: Session, from: string, to: string): Promise<void> {
  await mouse(session, 'mousePressed', from)
  await mouse(session, 'mouseMoved', to)
}

async function drag(session: Session, from: string, to: string): Promise<void> {
  await grab(session, from, to)
  await mouse(session, 'mouseReleased', to)
}

async function until(session: Session, wanted: unknown, probe: string, given: unknown[]): Promise<unknown> {
  let seen = await ask(session, probe, given)
  for (let tries = 0; tries < browser.tries && !isDeepStrictEqual(seen, wanted); tries += 1) {
    await pause(browser.step)
    seen = await ask(session, probe, given)
  }
  return seen
}

async function dress(session: Session, name: string, value: string): Promise<void> {
  await command(session, 'Network.setCookie', { name, value, url: session.client.address('/') })
}

async function press(session: Session, key: keyof typeof browser.keys): Promise<void> {
  const pressed = { key, code: key, windowsVirtualKeyCode: browser.keys[key] }
  await command(session, 'Input.dispatchKeyEvent', { type: 'keyDown', ...pressed })
  await command(session, 'Input.dispatchKeyEvent', { type: 'keyUp', ...pressed })
}

async function parts(session: Session): Promise<Part[]> {
  const nodes = dig(await command(session, 'Accessibility.getFullAXTree'), 'nodes')
  const told = (Array.isArray(nodes) ? nodes : []).filter((node) => dig(node, 'ignored') !== true)
  const said = (node: unknown, what: string): string => String(dig(node, what, 'value') ?? '')
  return told.map((node) => ({ role: said(node, 'role'), name: said(node, 'name') }))
}

function tabOf(session: Session): Tab {
  return {
    client: session.client,
    go: (route) => loading(session, () => command(session, 'Page.navigate', { url: session.client.address(route) })),
    ask: (probe, ...given) => ask(session, probe, given),
    until: (wanted, probe, ...given) => until(session, wanted, probe, given),
    click: (selector) => click(session, selector),
    follow: (selector) => loading(session, () => click(session, selector)),
    drag: (from, to) => loading(session, () => drag(session, from, to)),
    grab: (from, to) => grab(session, from, to),
    drop: (at) => mouse(session, 'mouseReleased', at),
    type: async (selector, text) => {
      await click(session, selector)
      await command(session, 'Input.insertText', { text })
    },
    dress: (name, value) => dress(session, name, value),
    press: (key) => press(session, key),
    prefer: async (value) => {
      await command(session, 'Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] })
    },
    parts: () => parts(session),
  }
}

export async function browsing(test: TestContext, who?: Parameters<typeof signIn>[1], size?: Size): Promise<Tab> {
  const client = await start(test)
  if (who) await signIn(client, who)
  const { wire, sessionId, close } = await opened(size ?? browser.size)
  test.after(close)
  const session = { wire, sessionId, client }
  await command(session, 'Page.enable')
  await command(session, 'Page.addScriptToEvaluateOnNewDocument', { source: readText(browser.probes) })
  await command(session, 'Page.addScriptToEvaluateOnNewDocument', { source: readText(browser.audit) })
  const metrics = { ...(size ?? browser.size), deviceScaleFactor: 1, mobile: false }
  await command(session, 'Emulation.setDeviceMetricsOverride', metrics)
  for (const [name, value] of client.cookies()) await dress(session, name, value)
  return tabOf(session)
}

import type { App, Handler, Outcome } from '../app.ts'
import { field } from '../domain/parse.ts'
import { digest, newToken, verifyPassword } from '../domain/password.ts'
import { get, run, transaction } from '../store.ts'
import { cookie, status } from '../web.ts'
import { after } from './outcomes.ts'

type Stored = { id: number; password_hash: string | null }

const routePattern = /^\/[\w/]*$/

export const signInPage: Handler = () => ({ page: 'signin', model: {} })

async function locked(app: App, username: string): Promise<boolean> {
  const since = after(app, -app.config.signInWindowSeconds)
  const failures = await get<{ count: number }>(app.store, 'signin.failures', { username, since })
  return (failures?.count ?? 0) >= app.config.signInMaxFailures
}

function refused(error: string, username: string): Outcome {
  return { page: 'signin', model: { error, username }, status: status.invalid }
}

async function failed(app: App, username: string): Promise<Outcome> {
  const since = after(app, -app.config.signInWindowSeconds)
  await transaction(app.store, async (store) => {
    await run(store, 'signin.prune', { since })
    await run(store, 'signin.fail', { username, at: app.now() })
  })
  return refused('signin', username)
}

async function opened(app: App, account_id: number): Promise<Outcome> {
  const { config } = app
  const token = newToken(config.tokenBytes)
  const session = { token_hash: digest(token), account_id, csrf: newToken(config.tokenBytes) }
  await transaction(app.store, async (store) => {
    await run(store, 'session.prune', { now: app.now() })
    await run(store, 'session.add', { ...session, expires_at: after(app, config.sessionSeconds) })
  })
  return { go: '/', cookies: [cookie(config, config.sessionCookie, token, config.sessionSeconds)] }
}

async function matching(app: App, typed: string, hash: string | null): Promise<boolean> {
  return hash === null || verifyPassword(app.config, typed, hash)
}

export const signIn: Handler = async ({ app, form }) => {
  const username = field(form, 'username')
  if (await locked(app, username)) return refused('locked', username)
  const found = await get<Stored>(app.store, 'account.byUsername', { username })
  const right = found && (await matching(app, field(form, 'password'), found.password_hash))
  return found && right ? opened(app, found.id) : failed(app, username)
}

export const signOut: Handler = async ({ app, account }) => {
  await run(app.store, 'session.remove', { token_hash: account?.token_hash ?? '' })
  return { go: '/signin', cookies: [cookie(app.config, app.config.sessionCookie, '', 0)] }
}

function safeRoute(route: string): string {
  return routePattern.test(route) ? route : '/'
}

function remembered(app: App, form: URLSearchParams, name: string, value: string): Outcome {
  return {
    go: safeRoute(field(form, 'back')),
    cookies: [cookie(app.config, name, value, app.config.preferenceSeconds)],
  }
}

export const chooseLanguage: Handler = async ({ app, account, form }) => {
  const { config, store } = app
  const language = field(form, 'language')
  if (!Object.hasOwn(config.languages, language)) return undefined
  if (account && !account.guest) await run(store, 'account.setLanguage', { id: account.id, language })
  return remembered(app, form, config.languageCookie, language)
}

export const chooseTheme: Handler = ({ app, form }) => {
  const theme = field(form, 'theme')
  if (!Object.hasOwn(app.config.themes, theme)) return undefined
  return remembered(app, form, app.config.themeCookie, theme)
}

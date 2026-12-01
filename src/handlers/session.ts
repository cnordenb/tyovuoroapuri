import type { App, Handler, Outcome } from '../app.ts'
import { field } from '../domain/parse.ts'
import { digest, newToken, verifyPassword } from '../domain/password.ts'
import { get, run } from '../store.ts'
import { cookie, status } from '../web.ts'
import { seconds } from './outcomes.ts'

type Stored = { id: number; password_hash: string }

const routePattern = /^\/[\w/]*$/

export const signInPage: Handler = () => ({ page: 'signin', model: {} })

async function locked(app: App, username: string): Promise<boolean> {
  const since = seconds(app) - app.config.signInWindowSeconds
  await run(app.store, 'signin.prune', { since })
  const failures = await get<{ count: number }>(app.store, 'signin.failures', { username, since })
  return (failures?.count ?? 0) >= app.config.signInMaxFailures
}

function refused(error: string, username: string): Outcome {
  return { page: 'signin', model: { error, username }, status: status.invalid }
}

export const signIn: Handler = async ({ app, form }) => {
  const { config, store } = app
  const username = field(form, 'username')
  if (await locked(app, username)) return refused('locked', username)
  const found = await get<Stored>(store, 'account.byUsername', { username })
  if (!found || !verifyPassword(config, field(form, 'password'), found.password_hash)) {
    await run(store, 'signin.fail', { username, at: seconds(app) })
    return refused('signin', username)
  }
  const token = newToken(config.tokenBytes)
  const expires_at = seconds(app) + config.sessionSeconds
  await run(store, 'session.prune', { now: seconds(app) })
  await run(store, 'session.add', {
    token_hash: digest(token),
    account_id: found.id,
    csrf: newToken(config.tokenBytes),
    expires_at,
  })
  return { go: '/', cookies: [cookie(config, config.sessionCookie, token, config.sessionSeconds)] }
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
  if (account) await run(store, 'account.setLanguage', { id: account.id, language })
  return remembered(app, form, config.languageCookie, language)
}

export const chooseTheme: Handler = ({ app, form }) => {
  const theme = field(form, 'theme')
  if (!Object.hasOwn(app.config.themes, theme)) return undefined
  return remembered(app, form, app.config.themeCookie, theme)
}

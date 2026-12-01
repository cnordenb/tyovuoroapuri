import { createServer } from 'node:http'
import type { IncomingMessage, Server } from 'node:http'
import { format } from 'node:util'
import type { Config } from './config.ts'

export type Request = { method: string; url: string; cookies: Record<string, string>; form: URLSearchParams }

type Body = string | Buffer

export type Reply = { status: number; headers: [string, string][]; body: Body }

export const status = {
  ok: 200,
  seeOther: 303,
  moved: 308,
  forbidden: 403,
  missing: 404,
  conflict: 409,
  tooLarge: 413,
  invalid: 422,
  failed: 500,
} as const

function parseCookies(header = ''): Record<string, string> {
  const pairs = header.split(';').map((pair) => pair.trim().split('='))
  return Object.fromEntries(pairs.filter((pair) => pair.length === 2))
}

export function cookie(config: Config, name: string, value: string, seconds: number): string {
  return format(config.cookieFormat, name, value, encodeURI(config.basePath), seconds)
}

export function reply(config: Config, code: number, headers: [string, string][] = [], body: Body = ''): Reply {
  const given = headers.map(([name]) => name)
  const standing = Object.entries(config.headers).filter(([name]) => !given.includes(name))
  return { status: code, headers: [...standing, ...headers], body }
}

function requestOf(incoming: IncomingMessage, body: string): Request {
  return {
    method: incoming.method ?? '',
    url: incoming.url ?? '',
    cookies: parseCookies(incoming.headers.cookie),
    form: new URLSearchParams(body),
  }
}

type Respond = (request: Request) => Promise<Reply>

async function answer(config: Config, respond: Respond, request: Request, size: number): Promise<Reply> {
  if (size > config.maxBodyBytes) return reply(config, status.tooLarge)
  try {
    return await respond(request)
  } catch (error) {
    console.error(error)
    return reply(config, status.failed)
  }
}

export function serve(config: Config, respond: Respond): Server {
  return createServer((incoming, outgoing) => {
    const chunks: Buffer[] = []
    let size = 0
    incoming.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size <= config.maxBodyBytes) chunks.push(chunk)
    })
    incoming.on('end', () => {
      const request = requestOf(incoming, Buffer.concat(chunks).toString())
      const sent = answer(config, respond, request, size).then((result) => {
        outgoing.writeHead(result.status, result.headers.flat())
        outgoing.end(result.body)
      })
      sent.catch((error: Error) => outgoing.destroy(error))
    })
  })
}

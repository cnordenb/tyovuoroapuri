import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { Config } from '../config.ts'

const separator = ':'
const derive = promisify<string, string, number, { N: number }, Buffer>(scrypt)

export function newToken(bytes: number): string {
  return randomBytes(bytes).toString('hex')
}

export function digest(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export async function hashPassword(config: Config, password: string, salt?: string): Promise<string> {
  const used = salt ?? newToken(config.passwordSaltBytes)
  const key = await derive(password, used, config.passwordKeyBytes, { N: config.passwordCost })
  return [used, key.toString('hex')].join(separator)
}

export async function verifyPassword(config: Config, password: string, stored: string): Promise<boolean> {
  const [salt] = stored.split(separator)
  const candidate = Buffer.from(await hashPassword(config, password, salt))
  const expected = Buffer.from(stored)
  return candidate.length === expected.length && timingSafeEqual(candidate, expected)
}

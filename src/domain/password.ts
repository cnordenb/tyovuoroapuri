import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { Config } from '../config.ts'

const separator = ':'

export function newToken(bytes: number): string {
  return randomBytes(bytes).toString('hex')
}

export function digest(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function hashPassword(config: Config, password: string, salt = newToken(config.passwordSaltBytes)): string {
  const key = scryptSync(password, salt, config.passwordKeyBytes, { N: config.passwordCost })
  return [salt, key.toString('hex')].join(separator)
}

export function verifyPassword(config: Config, password: string, stored: string): boolean {
  const [salt] = stored.split(separator)
  const candidate = Buffer.from(hashPassword(config, password, salt))
  const expected = Buffer.from(stored)
  return candidate.length === expected.length && timingSafeEqual(candidate, expected)
}

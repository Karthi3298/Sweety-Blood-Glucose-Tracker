import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true })

export function readConfig(env = process.env) {
  const { DATABASE_URL, APP_ORIGIN, SESSION_SECRET, APP_TIME_ZONE, PORT, NODE_ENV } = env
  if (!DATABASE_URL || !APP_ORIGIN || !APP_TIME_ZONE || !PORT || !SESSION_SECRET || SESSION_SECRET.length < 32) {
    throw new Error('Check .env. Set all required values and use a secret of at least 32 characters.')
  }
  const origin = new URL(APP_ORIGIN)
  if (origin.origin !== APP_ORIGIN || !['http:', 'https:'].includes(origin.protocol)) {
    throw new Error('APP_ORIGIN needs an HTTP(S) origin without a trailing slash.')
  }
  new Intl.DateTimeFormat('en', { timeZone: APP_TIME_ZONE })
  const port = Number(PORT)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.')
  const production = NODE_ENV === 'production'
  if (production && origin.protocol !== 'https:') throw new Error('Production needs HTTPS.')
  return {
    port, production, origin: APP_ORIGIN, secret: SESSION_SECRET,
    timeZone: APP_TIME_ZONE, databaseUrl: DATABASE_URL,
  }
}

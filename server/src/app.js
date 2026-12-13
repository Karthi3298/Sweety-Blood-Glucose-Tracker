import express from 'express'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import { fileURLToPath } from 'node:url'
import { authRoutes, cookieName, requireUser } from './routes/auth.js'
import { readingRoutes } from './routes/readings.js'
import { reportRoutes } from './routes/reports.js'
import { fail, handleError } from './middleware/errors.js'
import { todayIn } from './lib/today.js'

export function createApp(pool, config, clock = () => new Date()) {
  const app = express()
  app.disable('x-powered-by')
  if (config.production) app.set('trust proxy', 'loopback')
  const cookie = { path: '/', httpOnly: true, sameSite: 'lax', secure: config.production }
  const PgStore = connectPgSimple(session)

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    req.today = todayIn(config.timeZone, clock())
    if (!['GET', 'HEAD'].includes(req.method)) {
      if (req.get('origin') && req.get('origin') !== config.origin) {
        return fail(res, 403, 'ORIGIN', 'Request origin is not allowed.')
      }
      if (['POST', 'PUT'].includes(req.method) && req.path !== '/auth/logout' && !req.is('application/json')) {
        return fail(res, 400, 'JSON_REQUIRED', 'Send the data as JSON.')
      }
    }
    next()
  })
  app.use('/api', express.json({ limit: '16kb' }), session({
    name: cookieName,
    store: new PgStore({ pool, errorLog: () => console.error('Session store error.') }),
    secret: config.secret,
    resave: false,
    saveUninitialized: false,
    cookie: { ...cookie, maxAge: 8 * 60 * 60 * 1000 },
  }))
  app.use('/api/auth', authRoutes(pool, cookie))
  app.use('/api/readings', requireUser, readingRoutes(pool))
  app.use('/api/reports', requireUser, reportRoutes(pool))
  app.use('/api', (_req, res) => fail(res, 404, 'NOT_FOUND', 'Route not found.'))
  app.use('/api', handleError)

  const client = fileURLToPath(new URL('../../client/dist/', import.meta.url))
  app.use(express.static(client))
  app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: client }))
  return app
}

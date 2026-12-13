import express from 'express'
import { fileURLToPath } from 'node:url'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found.' } })
  })
  const client = fileURLToPath(new URL('../../client/dist/', import.meta.url))
  app.use(express.static(client))
  app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: client }))
  return app
}

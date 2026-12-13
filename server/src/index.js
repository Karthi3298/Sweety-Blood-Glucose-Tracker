import { readConfig } from './config.js'
import { createApp } from './app.js'
import { createPool } from './db/pool.js'

const config = readConfig()
const pool = createPool(config.databaseUrl)
createApp(pool, config).listen(config.port, '127.0.0.1', () => {
  console.log('Sweety API listening on port ' + config.port)
})

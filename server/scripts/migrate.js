import { readConfig } from '../src/config.js'
import { createPool } from '../src/db/pool.js'
import { migrate } from '../src/db/migrate.js'

const pool = createPool(readConfig().databaseUrl)
try {
  await migrate(pool)
  console.log('Database is up to date.')
} finally {
  await pool.end()
}

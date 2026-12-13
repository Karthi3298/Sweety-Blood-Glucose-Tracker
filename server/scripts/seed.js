import { readConfig } from '../src/config.js'
import { createPool } from '../src/db/pool.js'
import { seedDemo } from '../src/db/demo.js'
import { todayIn } from '../src/lib/today.js'

const config = readConfig()
if (config.production) throw new Error('Demo seeding is disabled in production.')
const pool = createPool(config.databaseUrl)
try {
  const created = await seedDemo(pool, todayIn(config.timeZone))
  console.log(created ? 'Demo created.' : 'Account already exists. No changes made.')
} catch {
  console.error('Seed failed. Check your database connection and run migrations first.')
  process.exitCode = 1
} finally {
  await pool.end()
}

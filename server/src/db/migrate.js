import { readdir, readFile } from 'node:fs/promises'

export async function migrate(pool) {
  const directory = new URL('../../migrations/', import.meta.url)
  const files = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(492604)')
    await client.query('CREATE TABLE IF NOT EXISTS migrations (filename text PRIMARY KEY)')
    for (const file of files) {
      const applied = await client.query('SELECT 1 FROM migrations WHERE filename = $1', [file])
      if (applied.rowCount) continue
      await client.query(await readFile(new URL(file, directory), 'utf8'))
      await client.query('INSERT INTO migrations (filename) VALUES ($1)', [file])
      console.log('Applied ' + file)
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

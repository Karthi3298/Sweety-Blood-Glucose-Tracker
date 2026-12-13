import pg from 'pg'

export function createPool(connectionString) {
  const pool = new pg.Pool({ connectionString })
  pool.on('error', () => console.error('Database connection lost.'))
  return pool
}

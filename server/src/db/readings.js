import { slots } from '../../../shared/readings.js'

const fields = "id, to_char(reading_date, 'YYYY-MM-DD') AS date, slot, value_mg_dl AS value"

export async function listReadings(pool, owner, date) {
  const result = await pool.query(
    `SELECT ${fields} FROM readings
     WHERE user_id = $1 AND ($2::date IS NULL OR reading_date = $2)
     ORDER BY reading_date DESC, array_position($3::text[], slot)`,
    [owner, date, slots],
  )
  return result.rows
}

export async function saveReading(pool, owner, id, { date, slot, value }) {
  const result = id
    ? await pool.query(
      `UPDATE readings SET reading_date = $3, slot = $4, value_mg_dl = $5, updated_at = now()
       WHERE id = $1 AND user_id = $2 RETURNING ${fields}`,
      [id, owner, date, slot, value],
    )
    : await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value_mg_dl)
       VALUES ($1, $2, $3, $4) RETURNING ${fields}`,
      [owner, date, slot, value],
    )
  return result.rows[0]
}

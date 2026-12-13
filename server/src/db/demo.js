import { shiftDay } from '../../../shared/dates.js'
import { slots } from '../../../shared/readings.js'
import { reportRange } from '../lib/periods.js'
import { hashPassword } from '../lib/password.js'

export function demoDays(today) {
  const { startDate } = reportRange(today, 'previousMonth')
  const days = []
  const averages = [114, 121, 118, 132, 124, 117, 107, 116, 120, 112, 128, 136, 126, 115, 120]
  for (let date = startDate; date < today; date = shiftDay(date, 1)) {
    const day = Number(date.slice(-2))
    if (day === 6) continue
    const mean = averages[(day - 1) % averages.length]
    days.push({ date, values: [mean - 20, mean + 14, mean + 2, mean + 4] })
  }
  days.push({ date: today, values: [96, 142, 123] })
  return days
}

export async function seedDemo(pool, today) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING RETURNING id`,
      ['Nila Rao', 'demo@example.com', await hashPassword('SweetyDemo26')],
    )
    // Never add data to an existing account or undo a demo user's edits.
    if (result.rowCount) {
      for (const { date, values } of demoDays(today)) {
        for (const [index, value] of values.entries()) {
          await client.query(
            'INSERT INTO readings (user_id, reading_date, slot, value_mg_dl) VALUES ($1, $2, $3, $4)',
            [result.rows[0].id, date, slots[index], value],
          )
        }
      }
    }
    await client.query('COMMIT')
    return result.rowCount === 1
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

import { slots } from '../../../shared/readings.js'

const statistics = `COUNT(*)::int AS count,
  MIN(value_mg_dl) AS lowest,
  MAX(value_mg_dl) AS highest,
  ROUND(AVG(value_mg_dl), 1)::float8 AS average`

const filter = 'FROM readings WHERE user_id = $1 AND reading_date >= $2 AND reading_date < $3'

export async function reportData(pool, owner, range, period) {
  const params = [owner, range.startDate, range.until]
  if (period === 'daily') {
    const result = await pool.query(
      `SELECT ${statistics}, COALESCE(json_agg(json_build_object(
        'id', id, 'date', to_char(reading_date, 'YYYY-MM-DD'), 'slot', slot, 'value', value_mg_dl
      ) ORDER BY array_position($4::text[], slot)), '[]') AS readings
      ${filter}`, [...params, slots],
    )
    return result.rows[0]
  }

  // The empty grouping set aggregates all readings. Each date gets its own row too.
  const result = await pool.query(
    `SELECT to_char(reading_date, 'YYYY-MM-DD') AS date, ${statistics}
     ${filter}
     GROUP BY GROUPING SETS ((), (reading_date))
     ORDER BY reading_date DESC NULLS FIRST`, params,
  )
  const [summary, ...days] = result.rows
  const { count, lowest, highest, average } = summary
  return { count, lowest, highest, average, days }
}

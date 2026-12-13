import { Router } from 'express'
import { listReadings, saveReading } from '../db/readings.js'
import { fail } from '../middleware/errors.js'
import { dateError, fullDay, slots, slotTaken, valueError } from '../../../shared/readings.js'

const missing = res => fail(res, 404, 'NOT_FOUND', 'Reading not found.')
const taken = (res, slot) => fail(res, 409, 'SLOT_TAKEN', slotTaken(slot), 'slot')

export function readingRoutes(pool) {
  const router = Router()

  router.get('/', async (req, res) => {
    const { date } = req.query
    const error = date !== undefined && dateError(date, req.today)
    if (error) return fail(res, 400, 'INVALID_DATE', error, 'date')
    res.json(await listReadings(pool, req.session.userId, date))
  })

  router.param('id', (req, res, next, id) => {
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) return missing(res)
    next()
  })

  async function save(req, res) {
    const owner = req.session.userId
    const id = req.params.id ? Number(req.params.id) : null
    if (id) {
      const existing = await pool.query('SELECT 1 FROM readings WHERE id = $1 AND user_id = $2', [id, owner])
      if (!existing.rowCount) return missing(res)
    }
    const { date, slot, value } = req.body
    const invalidDate = dateError(date, req.today)
    if (invalidDate) return fail(res, 400, 'INVALID_DATE', invalidDate, 'date')
    if (!slots.includes(slot)) return fail(res, 400, 'INVALID_SLOT', 'Choose a time slot.', 'slot')
    const invalidValue = valueError(value)
    if (invalidValue) return fail(res, 400, 'INVALID_VALUE', invalidValue, 'value')

    const readings = await listReadings(pool, owner, date)
    if (!id && readings.length === slots.length) return fail(res, 409, 'DAY_FULL', fullDay, 'slot')
    if (readings.some(row => row.id !== id && row.slot === slot)) return taken(res, slot)

    try {
      const row = await saveReading(pool, owner, id, { date, slot, value })
      if (!row) return missing(res)
      res.status(id ? 200 : 201).json(row)
    } catch (error) {
      // A concurrent request can fill the slot after the availability check.
      if (error.code === '23505' && error.constraint === 'one_reading_per_slot') return taken(res, slot)
      throw error
    }
  }

  router.post('/', save)
  router.put('/:id', save)
  router.delete('/:id', async (req, res) => {
    const result = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.session.userId])
    if (!result.rowCount) return missing(res)
    res.sendStatus(204)
  })
  return router
}

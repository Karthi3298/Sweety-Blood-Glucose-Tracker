import { Router } from 'express'
import { dateError } from '../../../shared/readings.js'
import { periods, reportRange } from '../lib/periods.js'
import { reportData } from '../db/reports.js'
import { fail } from '../middleware/errors.js'

export function reportRoutes(pool) {
  const router = Router()
  router.get('/', async (req, res) => {
    const { period, date } = req.query
    const error = dateError(date, req.today)
    if (error) return fail(res, 400, 'INVALID_DATE', error, 'date')
    if (!periods.includes(period)) return fail(res, 400, 'INVALID_PERIOD', 'Choose a valid report period.', 'period')
    if (period === 'previousMonth' && date.startsWith('0001-01-')) {
      return fail(res, 400, 'INVALID_DATE', 'Choose a date with a previous month.', 'date')
    }
    const range = reportRange(date, period)
    const data = await reportData(pool, req.session.userId, range, period)
    res.json({ period, startDate: range.startDate, endDate: range.endDate, ...data })
  })
  return router
}

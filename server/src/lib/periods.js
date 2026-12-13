import { shiftDay } from '../../../shared/dates.js'

export const periods = ['daily', 'monthToDate', 'previousMonth']
const firstDay = date => date.slice(0, 8) + '01'

export function reportRange(date, period) {
  if (period === 'previousMonth') {
    const until = firstDay(date)
    const endDate = shiftDay(until, -1)
    return { startDate: firstDay(endDate), endDate, until }
  }
  const startDate = period === 'daily' ? date : firstDay(date)
  return { startDate, endDate: date, until: shiftDay(date, 1) }
}

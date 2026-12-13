import { isDate } from './dates.js'

export const slotLabels = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
}
export const slots = Object.keys(slotLabels)
export const fullDay = 'You can add only 4 readings per day.'

export function slotTaken(slot) {
  const article = slot === 'morning_fasting' ? 'a' : 'an'
  return 'You already have ' + article + ' ' + slotLabels[slot] + ' reading for this date.'
}

export function dateError(date, today) {
  if (!isDate(date)) return 'Choose a valid date.'
  if (date > today) return 'Date cannot be in the future.'
}

export function valueError(value) {
  if (value == null || (typeof value === 'string' && !value.trim())) return 'Please enter a glucose value.'
  if (!Number.isInteger(value)) return 'Enter a whole number in mg/dL.'
  if (value < 40 || value > 600) return 'Value must be between 40 and 600 mg/dL.'
}

export function formatDate(date, options) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(date + 'T00:00Z'))
}

export function displayDate(date, compact = false, weekday = true) {
  const length = compact ? 'short' : 'long'
  return formatDate(date, {
    weekday: weekday ? length : undefined, day: 'numeric', month: length, year: 'numeric',
  })
}

export const logPath = date => '/?date=' + date
export const reportPath = (date, period = 'daily') => '/reports?date=' + date + '&period=' + period

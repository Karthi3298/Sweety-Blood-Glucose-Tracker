import { CalendarDays, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react'
import { isDate, shiftDay } from '../../../shared/dates.js'
import { displayDate } from '../format.js'

export default function DateControls({ date, today, onChange, report = false }) {
  const picker = <label className="picker">
    <CalendarDays />
    <span className="long-date">{displayDate(date, false, !report)}</span>
    <span className="short-date">{displayDate(date, true, !report)}</span>
    <ChevronDown size={20} />
    <input type="date" value={date} max={today} aria-label={report ? 'Report date' : 'Selected date'}
      onKeyDown={event => {
        if (['Enter', ' '].includes(event.key) && event.currentTarget.showPicker) {
          event.preventDefault()
          event.currentTarget.showPicker()
        }
      }}
      onChange={event => {
        const next = event.target.value
        if (isDate(next) && next <= today) onChange(next)
      }} />
  </label>

  return <>
    {report ? <div className="as-of"><span>As of</span>{picker}</div> : <h1>{picker}</h1>}
    <div className="day-stepper">
      <button aria-label="Previous day" disabled={date === '0001-01-01'} onClick={() => onChange(shiftDay(date, -1))}>
        <ChevronLeft size={19} />
      </button>
      <button onClick={() => onChange(today)}>Today</button>
      <button aria-label="Next day" disabled={date >= today} onClick={() => onChange(shiftDay(date, 1))}>
        <ChevronRight size={19} />
      </button>
    </div>
  </>
}

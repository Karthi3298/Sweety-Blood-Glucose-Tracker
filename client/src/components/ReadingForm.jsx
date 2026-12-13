import { useState } from 'react'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { dateError, fullDay, slotLabels, slots, slotTaken, valueError } from '../../../shared/readings.js'
import { displayDate } from '../format.js'
import { request } from '../api/request.js'
import { useData } from '../api/useData.js'
import { FieldError } from './Common.jsx'
import Dialog from './Dialog.jsx'

export default function ReadingForm({ initial, today, readings, onClose, onSaved }) {
  const [date, setDate] = useState(initial.date)
  const [slot, setSlot] = useState(initial.slot)
  const [value, setValue] = useState(String(initial.value ?? ''))
  const [issue, setIssue] = useState({})
  const [busy, setBusy] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const editing = Boolean(initial.id)
  const checkDate = !dateError(date, today) && (date !== initial.date || refresh > 0)
  const availability = useData(checkDate ? '/readings?date=' + date : null, refresh)
  const loading = checkDate && !availability.data
  const occupied = (checkDate ? availability.data ?? [] : readings).filter(row => row.id !== initial.id)
  const taken = key => occupied.some(row => row.slot === key)
  const conflict = occupied.length === 4 && !editing ? fullDay : taken(slot) && slotTaken(slot)
  const dateMessage = issue.field === 'date' ? issue.message : dateError(date, today)
  const slotMessage = issue.field === 'slot' ? issue.message : conflict
  const valueMessage = issue.field === 'value' && issue.message

  function validate() {
    if (dateMessage) return { field: 'date', message: dateMessage }
    if (!slots.includes(slot)) return { field: 'slot', message: 'Choose a time slot.' }
    if (conflict) return { field: 'slot', message: conflict }
    const message = valueError(/^\d+$/.test(value) ? Number(value) : value)
    if (message) return { field: 'value', message }
  }

  async function submit(event) {
    event.preventDefault()
    if (busy || loading) return
    const form = event.currentTarget
    function showError(error) {
      setIssue(error)
      if (error.field) form.elements[error.field].focus()
    }
    const error = validate()
    if (error) return showError(error)
    setBusy(true)
    try {
      await request(editing ? '/readings/' + initial.id : '/readings', {
        method: editing ? 'PUT' : 'POST', data: { date, slot, value: Number(value) },
      })
      onSaved(date, editing ? 'Reading updated.' : 'Reading added.')
    } catch (error) {
      if (error.field === 'slot') setRefresh(n => n + 1)
      showError(error)
      setBusy(false)
    }
  }

  return <Dialog title={editing ? 'Edit reading' : 'Add reading'} onClose={onClose} busy={busy}>
    <form onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="date">Date</label>
        <div className="input-wrap form-date">
          <input id="date" name="date" type="date" value={date} max={today} required
            aria-invalid={Boolean(dateMessage)} aria-describedby={dateMessage ? 'date-error' : undefined}
            onChange={event => { setDate(event.target.value); setIssue({}) }} />
          <span aria-hidden="true">{date ? displayDate(date, false, false) : 'Choose a date'}</span>
          <CalendarDays className="suffix" size={19} />
        </div>
        <FieldError message={dateMessage} id="date-error" />
      </div>
      <div className="field">
        <label htmlFor="slot">Time slot</label>
        <div className="input-wrap">
          <select id="slot" name="slot" value={slot} required
            aria-invalid={Boolean(slotMessage)} aria-describedby={slotMessage ? 'slot-error' : undefined}
            onChange={event => { setSlot(event.target.value); setIssue({}) }}>
            {slots.map(key => <option key={key} value={key} disabled={taken(key)}>
              {slotLabels[key]}{taken(key) && ' (taken)'}
            </option>)}
          </select>
          <ChevronDown className="suffix" size={20} />
        </div>
        {availability.error ? <button type="button" onClick={availability.retry}>Could not check slots. Try again</button>
          : loading ? <small role="status">Checking slots…</small> : <FieldError message={slotMessage} id="slot-error" />}
      </div>
      <div className="field">
        <label htmlFor="value">Glucose value</label>
        <div className="input-wrap">
          <input id="value" name="value" data-focus value={value} required inputMode="numeric" placeholder="e.g. 120"
            autoComplete="off" aria-invalid={Boolean(valueMessage)} aria-describedby={valueMessage ? 'value-unit value-error' : 'value-unit'}
            onChange={event => { setValue(event.target.value); setIssue({}) }} />
          <span className="suffix" id="value-unit">mg/dL</span>
        </div>
        <FieldError message={valueMessage} id="value-error" />
      </div>
      {!issue.field && <FieldError message={issue.message} />}
      <div className="dialog-actions">
        <button type="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="primary" disabled={busy || loading}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Save reading'}</button>
      </div>
    </form>
  </Dialog>
}

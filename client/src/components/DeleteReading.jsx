import { useState } from 'react'
import { slotLabels } from '../../../shared/readings.js'
import { displayDate } from '../format.js'
import { request } from '../api/request.js'
import { FieldError } from './Common.jsx'
import Dialog from './Dialog.jsx'

export default function DeleteReading({ reading, onClose, onSaved }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function remove() {
    if (busy) return
    setBusy(true)
    try {
      await request('/readings/' + reading.id, { method: 'DELETE' })
      onSaved(reading.date, 'Reading deleted.')
    } catch (error) {
      setError(error.message)
      setBusy(false)
    }
  }
  return <Dialog title="Delete reading?" busy={busy} onClose={onClose}>
    <p>Delete the <strong>{slotLabels[reading.slot]}</strong> reading of <strong>{reading.value} mg/dL</strong> on {displayDate(reading.date, false, false)}?</p>
    <FieldError message={error} />
    <div className="dialog-actions">
      <button data-focus onClick={onClose} disabled={busy}>Cancel</button>
      <button className="primary danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete reading'}</button>
    </div>
  </Dialog>
}

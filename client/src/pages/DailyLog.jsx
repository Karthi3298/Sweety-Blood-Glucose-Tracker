import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { LogTrend } from '../components/Trend.jsx'
import { fullDay, slots } from '../../../shared/readings.js'
import { useData } from '../api/useData.js'
import { reportPath } from '../format.js'
import { Loading, Retry } from '../components/Common.jsx'
import DailySummary from '../components/DailySummary.jsx'
import DateControls from '../components/DateControls.jsx'
import SlotList from '../components/SlotList.jsx'
import ReadingForm from '../components/ReadingForm.jsx'
import DeleteReading from '../components/DeleteReading.jsx'

export default function DailyLog({ date, today, onChange }) {
  const [revision, setRevision] = useState(0)
  const [dialog, setDialog] = useState(null)
  const [message, setMessage] = useState('')
  const controls = useRef(null)
  const { data, error, retry } = useData(reportPath(date), revision)
  const openSlot = slots.find(slot => !data?.readings.some(row => row.slot === slot))

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [message])

  useEffect(() => {
    if (dialog && dialog.reading.date !== date) setDialog(null)
  }, [date, dialog])

  function action(type, row) {
    setDialog({ type, reading: { date, ...row } })
  }

  function saved(destination, status) {
    setDialog(null)
    setMessage(status)
    setRevision(n => n + 1)
    if (destination !== date) onChange(destination)
    controls.current.focus({ preventScroll: true })
  }

  return <>
    <div className="toolbar" ref={controls} tabIndex={-1}>
      <DateControls date={date} today={today} onChange={onChange} />
      <button className="primary add-reading" disabled={!data || !openSlot}
        onClick={() => action('add', { slot: openSlot })}><Plus size={21} />Add reading</button>
      {!openSlot && <small className="full-day">{fullDay}</small>}
    </div>
    {error ? <Retry message="Could not load this day’s readings." retry={retry} /> : !data ? <Loading /> :
      <>
        <DailySummary data={data} />
        <div className="daily-grid">
          <SlotList readings={data.readings} onAction={action} />
          <LogTrend date={date} revision={revision} />
        </div>
      </>}
    {dialog && dialog.type === 'delete' && <DeleteReading reading={dialog.reading} onClose={() => setDialog(null)} onSaved={saved} />}
    {dialog && data && dialog.type !== 'delete' && <ReadingForm initial={dialog.reading} today={today} readings={data.readings}
      onClose={() => setDialog(null)} onSaved={saved} />}
    <div role="status" className={message ? 'toast' : ''}>{message}</div>
  </>
}

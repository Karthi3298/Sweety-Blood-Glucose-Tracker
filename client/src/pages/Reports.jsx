import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react'
import { useData } from '../api/useData.js'
import { displayDate, formatDate, logPath, reportPath } from '../format.js'
import { Loading, Retry, Value } from '../components/Common.jsx'
import DateControls from '../components/DateControls.jsx'
import SlotList from '../components/SlotList.jsx'
import { Trend } from '../components/Trend.jsx'

const periods = { daily: 'Daily', monthToDate: 'Month to date', previousMonth: 'Previous month' }

function Breakdown({ days }) {
  const [expanded, setExpanded] = useState(false)
  return <section className="panel breakdown">
    <div className="panel-heading">
      <h2>Daily breakdown</h2>
      {days.length > 3 && <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? <>Show fewer <ChevronUp size={16} /></> : <>Show all {days.length} days <ChevronDown size={16} /></>}
      </button>}
    </div>
    <div className="day-row headings">
      <span>Date</span><span>Readings</span><span>Lowest (mg/dL)</span><span>Highest (mg/dL)</span><span>Average (mg/dL)</span>
    </div>
    {(expanded ? days : days.slice(0, 3)).map(day =>
      <Link className="day-row" key={day.date} to={logPath(day.date)}>
        <strong>{formatDate(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
        <span>{day.count}<span className="mobile"> {day.count === 1 ? 'reading' : 'readings'}</span></span>
        <span><span className="mobile">Low </span>{day.lowest}</span>
        <span><span className="mobile">High </span>{day.highest}</span>
        <strong><span className="mobile">Avg </span>{day.average.toFixed(1)}<span className="mobile"> mg/dL</span></strong>
        <ChevronRight size={18} />
      </Link>)}
  </section>
}

function ReportSummary({ data }) {
  return <section className="panel report-summary" aria-label="Summary">
    <div>Average<Value number={data.average} average /></div>
    <div>Lowest<Value number={data.lowest} /></div>
    <div>Highest<Value number={data.highest} /></div>
    <div>Readings<span className="value">{data.count}</span></div>
  </section>
}

export default function Reports({ date, period, today, onChange }) {
  const selected = Object.hasOwn(periods, period) ? period : 'daily'
  const { data, error, retry } = useData(reportPath(date, selected))
  const daily = selected === 'daily'
  return <div className="reports">
    <div className="toolbar">
      <h1>Reports</h1>
      <DateControls date={date} today={today} onChange={onChange} report />
    </div>
    <div className="period">
      <div className="tabs" role="group" aria-label="Report period">
        {Object.entries(periods).map(([key, label]) =>
          <Link key={key} aria-current={selected === key ? 'true' : undefined} to={reportPath(date, key)}>{label}</Link>)}
      </div>
      {data && <h2>{daily ? displayDate(date) :
        (data.startDate === data.endDate ? '' : '1–') + displayDate(data.endDate, false, false)}</h2>}
    </div>
    {error ? <Retry message="Could not load this report." retry={retry} /> : !data ? <Loading label="Loading report…" /> : <>
      <ReportSummary data={data} />
      {!data.count ? <p className="panel empty">No readings for this period yet.</p> :
        daily ? <SlotList readings={data.readings} /> : <>
          <Trend data={data} />
          <Breakdown key={data.startDate + data.endDate} days={data.days} />
        </>}
      <Link className="open-log" to={logPath(date)}>Open daily log</Link>
    </>}
  </div>
}

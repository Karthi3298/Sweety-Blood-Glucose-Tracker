import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { displayDate, formatDate, reportPath } from '../format.js'
import { useData } from '../api/useData.js'
import { Loading, Retry } from './Common.jsx'
import '../styles/trend.css'

function scale(days) {
  const values = days.map(day => day.average)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const step = [10, 20, 25, 50, 100, 150].find(n => max - min <= 4 * n)
  const low = Math.floor(min / step) * step
  const high = Math.max(Math.ceil(max / step) * step, low + step)
  const bottom = high - low < 3 * step ? low - step : low
  const top = high - bottom < 3 * step ? high + step : high
  const ticks = []
  for (let tick = bottom; tick <= top; tick += step) ticks.push(tick)
  return { bottom, top, ticks }
}

function Plot({ days, endDate, compact }) {
  const container = useRef(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState(null)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  const height = compact ? 146 : width < 360 ? 165 : 215
  const { bottom, top, ticks } = scale(days)
  const dayCount = Number(endDate.slice(-2))
  const left = 40
  const right = width - 15
  const interval = Math.max(1, Math.ceil(dayCount * 32 / (right - left)))
  const x = n => dayCount === 1 ? width / 2 : left + (n - 1) * (right - left) / (dayCount - 1)
  const y = value => 14 + (top - value) * height / (top - bottom)
  const points = days.slice().reverse().map(day => {
    const n = Number(day.date.slice(-2))
    const text = displayDate(day.date, true, false) + ' · ' + day.average.toFixed(1) + ' mg/dL · ' +
      day.count + (day.count === 1 ? ' reading' : ' readings')
    return { ...day, n, x: x(n), y: y(day.average), text }
  })

  return <div className="plot" ref={container}>
    {width > left + 20 && <svg width={width} height={height + 50} role="group" aria-label="Daily average by calendar day in mg/dL">
      <defs>
        <linearGradient id="area" x2="0" gradientUnits="userSpaceOnUse" y1="14" y2={height + 14}>
          <stop stopColor="var(--accent)" stopOpacity=".23" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity=".015" />
        </linearGradient>
      </defs>
      {ticks.map(tick => <g key={tick} aria-hidden="true">
        <text x={left - 16} y={y(tick) + 5} textAnchor="end">{tick}</text>
        <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} strokeDasharray={tick === bottom ? '' : '3 5'} />
      </g>)}
      {Array.from({ length: dayCount }, (_, i) => i + 1).map(n => {
        const last = n === dayCount
        if (!last && n !== 1 && ((n - 1) % interval || dayCount - n < interval)) return null
        return <text key={n} x={x(n)} y={height + 42} textAnchor="middle" className={last ? 'last' : ''}>
          {n === 1 ? '1 ' + formatDate(endDate, { month: 'short' }) : n}
        </text>
      })}
      {points.map((point, index) => {
        const previous = points[index - 1]
        if (!previous || previous.n + 1 !== point.n) return null
        return <g key={point.date}>
          <polygon fill="url(#area)" points={[
            previous.x, previous.y, point.x, point.y, point.x, height + 14, previous.x, height + 14,
          ].join(' ')} />
          <line className="trend-line" x1={previous.x} y1={previous.y} x2={point.x} y2={point.y} />
        </g>
      })}
      {points.map((point, index) => <g key={point.date} tabIndex={0} role="img" aria-label={point.text}
        className="point" transform={'translate(' + point.x + ',' + point.y + ')'}
        onMouseEnter={() => setActive(point)} onMouseLeave={() => setActive(null)}
        onFocus={() => setActive(point)} onBlur={() => setActive(null)}
        onClick={() => setActive(point)} onKeyDown={event => { if (event.key === 'Escape') setActive(null) }}>
        <circle r="13" fill="transparent" />
        {index === points.length - 1 && <circle r="11" fill="var(--accent)" opacity=".22" />}
        <circle className={index === points.length - 1 ? 'latest' : 'dot'} r={index === points.length - 1 ? 6 : 4.5} />
      </g>)}
    </svg>}
    {active && <div className="tooltip" aria-hidden="true"
      style={{ top: active.y, left: 'clamp(0px, ' + (active.x - 108) + 'px, 100% - 216px)' }}>{active.text}</div>}
  </div>
}

export function Trend({ data, onLog = false }) {
  const { startDate, endDate, days } = data
  const month = formatDate(endDate, { month: 'long' })
  const range = (startDate === endDate ? '' : '1–') + displayDate(endDate, true, false)
  return <section className="panel trend">
    <div className="trend-heading">
      <div>
        <h2>{onLog ? month + ' so far' : 'Daily averages'}</h2>
        <p>{onLog ? 'Daily average  ·  ' + range + '  ·  mg/dL' : 'Glucose in mg/dL  ·  Gaps indicate days without readings'}</p>
      </div>
      {onLog ? <ReportsLink date={endDate} /> : <span className="legend">Daily average</span>}
    </div>
    <Plot days={days} endDate={endDate} compact={!onLog} />
  </section>
}

function ReportsLink({ date }) {
  return <Link className="view-reports" to={reportPath(date, 'monthToDate')}>View reports <ArrowRight size={20} /></Link>
}

export function LogTrend({ date, revision }) {
  const { data, error, retry } = useData(reportPath(date, 'monthToDate'), revision)
  if (error) return <Retry message="Could not load the monthly trend." retry={retry} />
  if (!data) return <Loading label="Loading trend…" />
  if (!data.count) return <ReportsLink date={date} />
  return <Trend data={data} onLog />
}

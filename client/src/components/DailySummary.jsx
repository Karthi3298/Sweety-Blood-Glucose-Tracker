import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { slots } from '../../../shared/readings.js'
import { Value } from './Common.jsx'

export default function DailySummary({ data }) {
  return <section className="daily-summary">
    <div className="daily-mean">
      <h2>Daily average</h2>
      <Value number={data.average} average />
    </div>
    <div className="extremes">
      <div><span><ArrowDownRight />Lowest</span><Value number={data.lowest} /></div>
      <div><span><ArrowUpRight />Highest</span><Value number={data.highest} /></div>
    </div>
    <div className="progress">
      <strong>{data.count} of 4 logged</strong>
      <div aria-hidden="true">{slots.map((slot, i) =>
        <span key={slot} className={i < data.count ? 'filled' : ''} />)}</div>
    </div>
  </section>
}

import { Activity, ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Value } from './Common.jsx'
import Landscape from './Landscape.jsx'

export default function DailySummary({ data }) {
  return <section className="daily-summary">
    <Landscape />
    <div className="daily-mean">
      <h2><Activity size={22} />Daily average</h2>
      <Value number={data.average} average />
    </div>
    <div className="extremes">
      <div>
        <span><ArrowDownRight size={19} />Lowest</span>
        <Value number={data.lowest} />
      </div>
      <div>
        <span><ArrowUpRight size={19} />Highest</span>
        <Value number={data.highest} />
      </div>
    </div>
  </section>
}

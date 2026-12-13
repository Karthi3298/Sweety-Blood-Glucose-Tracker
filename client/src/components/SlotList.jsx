import { Coffee, Ellipsis, MoonStar, Pencil, Plus, Sun, Sunrise, Trash2 } from 'lucide-react'
import { slotLabels, slots } from '../../../shared/readings.js'
import Menu from './Menu.jsx'
import { Value } from './Common.jsx'

const icons = { morning_fasting: Sunrise, after_breakfast: Coffee, after_lunch: Sun, after_dinner: MoonStar }

export default function SlotList({ readings, onAction }) {
  return <section className="panel readings">
    <div className="readings-heading">
      <h2>Readings</h2>
      {onAction && <div className="progress">
        <div aria-hidden="true">{slots.map((slot, index) =>
          <span key={slot} className={index < readings.length ? 'filled' : ''} />)}</div>
        <span>{readings.length} of 4 logged</span>
      </div>}
    </div>
    {!readings.length && <p className="notice">No readings yet. Add your first reading to get started.</p>}
    <ul>
      {slots.map(slot => {
        const row = readings.find(reading => reading.slot === slot)
        if (!row && !onAction) return null
        const Icon = icons[slot]
        const label = slotLabels[slot]
        return <li key={slot}>
          <span className={'slot-icon ' + slot}><Icon /></span>
          <strong>{label}</strong>
          {row ? <>
            <Value number={row.value} />
            {onAction && <Menu label={label + ' actions'} className="icon" trigger={<Ellipsis />}>
              <button onClick={() => onAction('edit', row)}><Pencil size={17} />Edit</button>
              <button className="danger" onClick={() => onAction('delete', row)}><Trash2 size={17} />Delete</button>
            </Menu>}
          </> : <button className="add-slot" aria-label={'Add ' + label} onClick={() => onAction('add', { slot })}>
            <Plus size={18} />Add
          </button>}
        </li>
      })}
    </ul>
  </section>
}

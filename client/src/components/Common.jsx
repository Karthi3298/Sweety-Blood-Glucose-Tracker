import { CircleAlert, LoaderCircle } from 'lucide-react'

export function Brand() {
  return <span className="brand"><img src="/sweety-mark.svg" alt="" />Sweety</span>
}

export function FieldError({ message, id }) {
  if (!message) return null
  return <span id={id} className="field-error" role="alert"><CircleAlert size={17} />{message}</span>
}

export function Loading({ label = 'Loading readings…' }) {
  return <div className="loading" role="status"><LoaderCircle size={20} />{label}</div>
}

export function Retry({ message, retry }) {
  return <div className="retry panel" role="alert">{message}<button onClick={retry}>Try again</button></div>
}

export function Value({ number, average = false }) {
  return <span className="value">
    {number == null ? '—' : average ? number.toFixed(1) : number}
    <span className="unit">mg/dL</span>
  </span>
}

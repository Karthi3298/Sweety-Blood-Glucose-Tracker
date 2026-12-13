import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ title, onClose, busy, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('[data-focus]')?.focus()
    return () => dialog.close()
  }, [])

  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => {
    event.preventDefault()
    if (!busy) onClose()
  }}>
    <div className="dialog-title">
      <h2 id="dialog-title">{title}</h2>
      <button className="icon" aria-label="Close" disabled={busy} onClick={onClose}><X /></button>
    </div>
    {children}
  </dialog>
}

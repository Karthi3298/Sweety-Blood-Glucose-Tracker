import { useEffect, useRef, useState } from 'react'

export default function Menu({ label, trigger, className, children }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const button = useRef(null)
  useEffect(() => {
    if (!open) return
    function outside(event) {
      if (!root.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  function close() {
    setOpen(false)
    button.current.focus()
  }

  return <div className="menu" ref={root} onKeyDown={e => {
    if (open && e.key === 'Escape') close()
  }}>
    <button ref={button} className={className} aria-label={label} aria-expanded={open}
      onClick={() => setOpen(!open)}>{trigger}</button>
    {open && <div className="menu-options panel" onClick={close}>{children}</div>}
  </div>
}

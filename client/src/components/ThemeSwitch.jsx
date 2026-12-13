import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function ThemeSwitch() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'

  function toggle() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document.querySelector('meta[name="theme-color"]').content = dark ? '#f7f7fc' : '#12131f'
    setDark(!dark)
    try {
      localStorage.setItem('sweety-theme', next)
    } catch {
      // Still allow switching for this visit when storage is unavailable.
    }
  }

  return <button type="button" className="theme-switch" aria-label={label} title={label} onClick={toggle}>
    <Sun size={19} /><Moon size={18} />
  </button>
}

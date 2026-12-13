import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { BookOpen, ChartNoAxesCombined, ChevronDown, LogOut } from 'lucide-react'
import ThemeSwitch from './ThemeSwitch.jsx'
import { Brand, FieldError } from './Common.jsx'
import Menu from './Menu.jsx'
import { request } from '../api/request.js'
import { logPath, reportPath } from '../format.js'

export default function Header({ user, date, onLogout }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const initials = user.name.split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase()

  async function logout() {
    setBusy(true)
    try {
      await request('/auth/logout', { method: 'POST' })
      onLogout()
    } catch {
      setError('Could not log out. Please try again.')
      setBusy(false)
    }
  }

  return <header>
    <div className="wrap navbar">
      <Brand />
      <nav aria-label="Main">
        <NavLink to={logPath(date)}><BookOpen size={19} />Daily log</NavLink>
        <NavLink to={reportPath(date)}><ChartNoAxesCombined size={20} />Reports</NavLink>
      </nav>
      <ThemeSwitch />
      <Menu label={'Account for ' + user.name} className="profile"
        trigger={<><span className="initials">{initials}</span><span className="profile-name">{user.name}</span><ChevronDown size={18} /></>}>
        <strong>{user.name}</strong>
        <button onClick={logout} disabled={busy}><LogOut size={18} />Log out</button>
      </Menu>
    </div>
    <FieldError message={error} />
  </header>
}

import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronDown, LogOut } from 'lucide-react'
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
        <NavLink to={logPath(date)}>Daily log</NavLink>
        <NavLink to={reportPath(date)}>Reports</NavLink>
      </nav>
      <Menu label={'Account for ' + user.name} className="profile"
        trigger={<><span className="initials">{initials}</span><span className="profile-name">{user.name}</span><ChevronDown size={18} /></>}>
        <strong>{user.name}</strong>
        <button onClick={logout} disabled={busy}><LogOut size={18} />Log out</button>
      </Menu>
    </div>
    <FieldError message={error} />
  </header>
}

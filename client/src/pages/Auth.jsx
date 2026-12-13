import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { accountError } from '../../../shared/auth.js'
import { Brand, FieldError } from '../components/Common.jsx'
import { request } from '../api/request.js'
import ThemeSwitch from '../components/ThemeSwitch.jsx'
import Landscape from '../components/Landscape.jsx'

export default function Auth({ register = false, onLogin }) {
  const [visible, setVisible] = useState(false)
  const [issue, setIssue] = useState({})
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const invalid = accountError(data, register)
    if (invalid) {
      setIssue(invalid)
      form.elements[invalid.field].focus()
      return
    }
    setBusy(true)
    setIssue({})
    try {
      if (register) {
        await request('/auth/register', { method: 'POST', data })
        navigate('/login', { replace: true, state: { created: true } })
      } else {
        const session = await request('/auth/login', { method: 'POST', data })
        onLogin(session)
        navigate('/', { replace: true })
      }
    } catch (error) {
      setIssue(error)
      if (error.field) form.elements[error.field].focus()
    } finally {
      setBusy(false)
    }
  }

  function field(name, label, type = 'text', autoComplete = name) {
    const invalid = issue.field === name
    return <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        <input id={name} name={name} type={type} required autoComplete={autoComplete}
          aria-invalid={invalid} aria-describedby={invalid ? 'auth-error' : undefined}
          onChange={() => setIssue({})} />
        {name === 'password' && <button className="icon suffix" type="button"
          aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff /> : <Eye />}
        </button>}
      </div>
      {invalid && <FieldError id="auth-error" message={issue.message} />}
    </div>
  }

  return <main className="auth">
    <div className="auth-card panel">
      <ThemeSwitch />
      <div className="landscape">
        <Landscape />
        <Brand />
        <p>Your glucose log,<br /><span>one day at a time.</span></p>
      </div>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Brand />
        <h1>{register ? 'Create an account' : 'Welcome back'}</h1>
        <p>{register ? 'Get started with your daily log.' : 'Sign in to your daily log.'}</p>
        {!register && location.state?.created && <p className="notice" role="status">Account created. Please sign in.</p>}
        {register && field('name', 'Name')}
        {field('email', 'Email address', 'email')}
        {field('password', 'Password', visible ? 'text' : 'password', register ? 'new-password' : 'current-password')}
        {register && <small>At least 8 characters, up to 72 UTF-8 bytes.</small>}
        {!issue.field && <FieldError message={issue.message} />}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        <div className="switch-auth">
          {register ? 'Already have an account? ' : 'New to Sweety? '}
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link>
        </div>
      </form>
    </div>
  </main>
}

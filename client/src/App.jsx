import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom'
import { isDate } from '../../shared/dates.js'
import { request } from './api/request.js'
import Header from './components/Header.jsx'
import { Loading, Retry } from './components/Common.jsx'
import Auth from './pages/Auth.jsx'
import DailyLog from './pages/DailyLog.jsx'
import Reports from './pages/Reports.jsx'

function Dashboard({ session, onLogout }) {
  const [params, setParams] = useSearchParams()
  const { user, today } = session
  const requested = params.get('date')
  const date = isDate(requested) && requested <= today ? requested : today

  function onChange(date) {
    const next = new URLSearchParams(params)
    next.set('date', date)
    setParams(next)
  }

  return <>
    <Header user={user} date={date} onLogout={onLogout} />
    <main className="wrap content">
      <Routes>
        <Route path="/" element={<DailyLog date={date} today={today} onChange={onChange} />} />
        <Route path="/reports" element={<Reports date={date} today={today} period={params.get('period')} onChange={onChange} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  </>
}

export default function App() {
  const [session, setSession] = useState(undefined)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const userId = session?.user.id

  useEffect(() => {
    let controller
    function logout() {
      controller?.abort()
      setSession(null)
      setFailed(false)
    }
    async function restore() {
      controller?.abort()
      controller = new AbortController()
      const { signal } = controller
      try {
        const result = await request('/auth/me', { signal })
        if (!signal.aborted) {
          setSession(result)
          setFailed(false)
        }
      } catch {
        // A temporary network outage on focus should not discard an open form.
        if (!signal.aborted && !userId) setFailed(true)
      }
    }
    window.addEventListener('signed-out', logout)
    if (userId) window.addEventListener('focus', restore)
    else restore()
    return () => {
      controller?.abort()
      window.removeEventListener('signed-out', logout)
      window.removeEventListener('focus', restore)
    }
  }, [userId, attempt])

  if (failed) return <Retry message="Could not check your session." retry={() => {
    setSession(undefined)
    setFailed(false)
    setAttempt(n => n + 1)
  }} />
  if (session === undefined) return <Loading label="Opening Sweety…" />
  if (session) return <Dashboard key={userId} session={session} onLogout={() => setSession(null)} />
  return <Routes>
    <Route path="/login" element={<Auth key="login" onLogin={setSession} />} />
    <Route path="/register" element={<Auth key="register" register />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
}

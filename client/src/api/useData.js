import { useEffect, useState } from 'react'
import { request } from './request.js'

export function useData(path, revision = 0) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})
  const key = [path, revision, attempt].join(':')
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    const { signal } = controller
    request(path, { signal }).then(data => {
      if (!signal.aborted) setResult({ key, data })
    }).catch(error => {
      if (!signal.aborted) setResult({ key, error })
    })
    return () => controller.abort()
  }, [path, key])

  const current = key === result.key ? result : {}
  return { ...current, retry: () => setAttempt(n => n + 1) }
}

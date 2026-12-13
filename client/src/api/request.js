export async function request(path, { method = 'GET', data, signal } = {}) {
  const response = await fetch('/api' + path, {
    method, signal,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  })
  if (response.status === 204) return
  if (response.status === 401 && path !== '/auth/login') {
    window.dispatchEvent(new Event('signed-out'))
  }
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    const error = result?.error
    throw Object.assign(new Error(error?.message || 'Could not reach Sweety. Please try again.'), error)
  }
  return result
}

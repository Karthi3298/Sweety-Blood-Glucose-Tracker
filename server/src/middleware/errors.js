export function fail(res, status, code, message, field) {
  return res.status(status).json({ error: { code, message, field } })
}

export function handleError(error, _req, res, _next) {
  if (error.type === 'entity.parse.failed' || error.status === 413) {
    return fail(res, 400, 'INVALID_BODY', 'Send a valid JSON object under 16 KB.')
  }
  console.error('Request failed.', error.code || 'INTERNAL')
  fail(res, 500, 'INTERNAL', 'Something went wrong. Please try again.')
}

import { Router } from 'express'
import bcrypt from 'bcrypt'
import { promisify } from 'node:util'
import { accountError } from '../../../shared/auth.js'
import { hashPassword } from '../lib/password.js'
import { fail } from '../middleware/errors.js'

export const cookieName = 'sweety.sid'

export function requireUser(req, res, next) {
  if (!req.session.userId) return fail(res, 401, 'UNAUTHENTICATED', 'Please sign in.')
  next()
}

export function authRoutes(pool, cookie) {
  const router = Router()
  router.post('/register', async (req, res) => {
    const issue = accountError(req.body, true)
    if (issue) return fail(res, 400, 'INVALID_ACCOUNT', issue.message, issue.field)
    const { name, email, password } = req.body
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING RETURNING id, name, email`,
      [name.trim(), email.trim().toLowerCase(), await hashPassword(password)],
    )
    if (!rows.length) return fail(res, 409, 'EMAIL_TAKEN', 'This email is already registered.', 'email')
    res.status(201).json({ user: rows[0] })
  })

  router.post('/login', async (req, res) => {
    const { email, password } = req.body
    const invalid = () => fail(res, 401, 'INVALID_LOGIN', 'Email or password is incorrect.')
    if (accountError(req.body, false)) return invalid()
    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1', [email.trim().toLowerCase()],
    )
    const user = rows[0]
    if (!user || !await bcrypt.compare(password, user.password_hash)) return invalid()
    await promisify(req.session.regenerate.bind(req.session))()
    req.session.userId = user.id
    res.json({ user: { id: user.id, name: user.name, email: user.email }, today: req.today })
  })

  router.get('/me', requireUser, async (req, res) => {
    const { rows } = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.session.userId])
    if (!rows.length) return fail(res, 401, 'UNAUTHENTICATED', 'Please sign in.')
    res.json({ user: rows[0], today: req.today })
  })

  router.post('/logout', requireUser, async (req, res) => {
    await promisify(req.session.destroy.bind(req.session))()
    res.clearCookie(cookieName, cookie).sendStatus(204)
  })
  return router
}

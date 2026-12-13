import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import bcrypt from 'bcrypt'
import { app, pool, account } from './helpers.js'
import { todayIn } from '../src/lib/today.js'

test('registration, session rotation, restoration and logout', async () => {
  const agent = request.agent(app)
  const user = account()
  const register = await agent.post('/api/auth/register').send({
    ...user, name: '  Test Patient  ', email: ' ' + user.email.toUpperCase() + ' ',
  }).expect(201)
  const { id } = register.body.user
  const expected = { id, name: user.name, email: user.email }
  assert.deepEqual(register.body, { user: expected })
  const { rows } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [id])
  const hash = rows[0].password_hash
  assert.equal(bcrypt.getRounds(hash), 12)
  assert.ok(await bcrypt.compare(user.password, hash))
  await agent.get('/api/auth/me').expect(401)
  await agent.post('/api/auth/register').send(user).expect(409)
  for (const input of [{ ...user, password: user.password.trim() }, account()]) {
    const response = await agent.post('/api/auth/login').send(input).expect(401)
    assert.equal(response.body.error.message, 'Email or password is incorrect.')
  }
  const first = await agent.post('/api/auth/login').send(user).expect(200)
  assert.deepEqual(first.body, { user: expected, today: '2026-10-17' })
  const cookie = first.headers['set-cookie'][0]
  assert.match(cookie, /Expires=.*HttpOnly.*SameSite=Lax/)
  const second = await agent.post('/api/auth/login').send(user).expect(200)
  assert.notEqual(second.headers['set-cookie'][0], cookie)
  await request(app).get('/api/auth/me').set('Cookie', cookie.split(';')[0]).expect(401)
  await agent.get('/api/auth/me').expect(200, first.body)
  await agent.post('/api/auth/logout').expect('set-cookie', /Expires=Thu, 01 Jan 1970/).expect(204)
  await request(app).get('/api/auth/me').set('Cookie', second.headers['set-cookie'][0].split(';')[0]).expect(401)
})

test('reject malformed accounts, non-JSON input and cross-origin writes', async () => {
  const register = () => request(app).post('/api/auth/register')
  for (const bad of [{ name: '  ' }, { email: 'a@b' }, { password: 'short' }, { password: 'é'.repeat(37) }]) {
    await register().send({ ...account(), ...bad }).expect(400)
  }
  await register().send('form=data').expect(400)
  await register().set('Content-Type', 'application/json').send('{').expect(400)
  await register().set('Origin', 'https://other.example').send(account()).expect(403)
})

test('today changes at midnight in Kolkata', () => {
  assert.equal(todayIn('Asia/Kolkata', new Date('2026-09-30T18:29:59Z')), '2026-09-30')
  assert.equal(todayIn('Asia/Kolkata', new Date('2026-09-30T18:30:00Z')), '2026-10-01')
})

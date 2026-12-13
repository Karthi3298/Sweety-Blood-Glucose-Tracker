import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { slots } from '../../shared/readings.js'
import { app, signIn } from './helpers.js'

const url = '/api/readings'
const date = '2026-10-15'
const sample = { date, slot: 'after_lunch', value: 100 }

test('lists and mutations are session-private, even with a supplied owner', async () => {
  for (const method of ['get', 'post', 'put', 'delete']) {
    const path = ['put', 'delete'].includes(method) ? url + '/1' : url
    await request(app)[method](path).send(sample).expect(401)
  }
  const a = await signIn()
  const b = await signIn()
  const owner = (await a.get('/api/auth/me')).body.user.id
  const first = await a.post(url).send(sample).expect(201)
  const path = url + '/' + first.body.id
  await b.get(url).query({ userId: owner }).expect(200, [])
  await b.put(path).send({ ...sample, value: 123 }).expect(404)
  await b.delete(path).expect(404)
  await b.post(url).send({ ...sample, user_id: owner, value: 200 }).expect(201)
  await a.get(url).expect(200, [first.body])
  assert.equal((await b.get(url)).body[0].value, 200)
})

test('only real dates, exact slots and integer JSON numbers within limits', async () => {
  const agent = await signIn()
  for (const value of [undefined, null, '', ' ', '100', true, 39, 601, 100.5]) {
    const response = await agent.post(url).send({ ...sample, value }).expect(400)
    assert.equal(response.body.error.field, 'value')
  }
  for (const date of [undefined, '', '2026-02-29', '2026-2-01', '2026-10-18', '2026-01-32']) {
    await agent.post(url).send({ ...sample, date }).expect(400)
  }
  for (const slot of ['dinner', undefined, 'toString']) {
    await agent.post(url).send({ ...sample, slot }).expect(400)
  }
  await agent.get(url + '?date=').expect(400)
  const earlier = await agent.post(url).send({ ...sample, date: '2024-02-29', value: 40 }).expect(201)
  const later = await agent.post(url).send({ ...sample, value: 600 }).expect(201)
  await agent.get(url).expect(200, [later.body, earlier.body])
})

test('concurrent saves, full days, safe edits and freeing a slot', async () => {
  const agent = await signIn()
  const responses = await Promise.all([agent.post(url).send(sample), agent.post(url).send(sample)])
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409])
  assert.equal(responses.find(r => r.status === 409).body.error.message,
    'You already have an After lunch reading for this date.')
  const path = url + '/' + responses.find(r => r.status === 201).body.id
  for (const slot of slots.filter(slot => slot !== sample.slot)) {
    await agent.post(url).send({ ...sample, slot }).expect(201)
  }
  const full = await agent.post(url).send(sample).expect(409)
  assert.equal(full.body.error.code, 'DAY_FULL')
  await agent.put(path).send({ ...sample, value: 131 }).expect(200)
  await agent.put(path).send({ ...sample, slot: slots[0] }).expect(409)
  const list = await agent.get(url).query({ date }).expect(200)
  assert.deepEqual(list.body.map(row => row.slot), slots)
  assert.equal(list.body[2].value, 131)
  await agent.delete(path).expect(204)
  await agent.delete(path).expect(404)
  await agent.post(url).send(sample).expect(201)
})

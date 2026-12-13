import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { app, signIn } from './helpers.js'
import { slots } from '../../shared/readings.js'
import { demoDays } from '../src/db/demo.js'

async function add(agent, date, values) {
  const readings = []
  for (const [i, value] of values.entries()) {
    const result = await agent.post('/api/readings').send({ date, slot: slots[i], value }).expect(201)
    readings.push(result.body)
  }
  return readings
}

async function report(agent, date, period = 'daily') {
  return (await agent.get('/api/reports').query({ date, period }).expect(200)).body
}

test('daily totals, slot order, moving a reading and invalid queries', async () => {
  const date = '2026-10-15'
  await request(app).get('/api/reports').expect(401)
  const agent = await signIn()
  for (const query of [{}, { date, period: 'month' }, { date: '2026-02-29', period: 'daily' }]) {
    await agent.get('/api/reports').query(query).expect(400)
  }
  await agent.get('/api/reports?date=0001-01-01&period=previousMonth').expect(400)
  const readings = await add(agent, date, [96, 142, 123])
  const expected = {
    period: 'daily', startDate: date, endDate: date, count: 3,
    lowest: 96, highest: 142, average: 120.3, readings,
  }
  assert.deepEqual(await report(agent, date), expected)
  const dinner = { date, slot: slots[3], value: 131 }
  const result = await agent.post('/api/readings').send(dinner).expect(201)
  const full = await report(agent, date)
  assert.equal(full.average, 123)
  assert.equal(full.count, 4)
  const target = '2026-10-16'
  await agent.put('/api/readings/' + result.body.id).send({ ...dinner, date: target }).expect(200)
  assert.deepEqual(await report(agent, date), expected)
  assert.equal((await report(agent, target)).average, 131)
})

test('month summaries weight all values, respect both boundaries and exclude other users', async () => {
  const agent = await signIn()
  const other = await signIn()
  const date = '2026-10-15'
  await add(agent, '2026-08-31', [400])
  await add(agent, '2026-09-01', [50])
  await add(agent, '2026-09-30', [150])
  await add(agent, '2026-10-01', [100, 120, 140])
  await add(agent, date, [200])
  await add(agent, '2026-10-16', [300])
  await add(other, date, [600])
  await add(other, '2026-10-05', [500])
  assert.deepEqual(await report(agent, date, 'monthToDate'), {
    period: 'monthToDate', startDate: '2026-10-01', endDate: date,
    count: 4, average: 140, lowest: 100, highest: 200,
    days: [
      { date, count: 1, average: 200, lowest: 200, highest: 200 },
      { date: '2026-10-01', count: 3, average: 120, lowest: 100, highest: 140 },
    ],
  })
  assert.equal((await report(other, date)).average, 600)
  const previous = await report(agent, date, 'previousMonth')
  assert.equal(previous.average, 100)
  assert.deepEqual(previous.days.map(day => day.date), ['2026-09-30', '2026-09-01'])
})

test('January, leap February and empty reports', async () => {
  const agent = await signIn()
  for (const [anchor, start, end] of [
    ['2025-01-15', '2024-12-01', '2024-12-31'],
    ['2024-03-01', '2024-02-01', '2024-02-29'],
  ]) {
    await add(agent, end, [89])
    const data = await report(agent, anchor, 'previousMonth')
    assert.deepEqual([data.startDate, data.endDate, data.count], [start, end, 1])
  }
  for (const period of ['daily', 'monthToDate', 'previousMonth']) {
    const data = await report(agent, '2023-01-01', period)
    assert.deepEqual([data.count, data.lowest, data.highest, data.average], [0, null, null, null])
    assert.deepEqual(data.days ?? data.readings, [])
  }
})

test('a first-of-month demo includes a prior complete day, a gap and three readings today', () => {
  const days = demoDays('2024-03-01')
  assert.equal(days.length, 29)
  assert.ok(!days.some(day => day.date === '2024-02-06'))
  assert.equal(days.at(-2).values.length, 4)
  assert.deepEqual(days.at(-1), { date: '2024-03-01', values: [96, 142, 123] })
})

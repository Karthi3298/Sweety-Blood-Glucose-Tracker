import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium, expect } from '@playwright/test'
import { createApp } from '../src/app.js'
import { readConfig } from '../src/config.js'
import { account, pool } from './helpers.js'

test('register, log readings, recover from failures, move a reading and sign out', async t => {
  const config = { ...readConfig(), timeZone: 'Asia/Kolkata' }
  const app = createApp(pool, config, () => new Date('2026-10-15T12:00Z'))
  const server = app.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  config.origin = 'http://127.0.0.1:' + server.address().port
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource:')) errors.push(message.text())
  })
  const button = name => page.getByRole('button', { name, exact: true })
  const link = name => page.getByRole('link', { name, exact: true })
  const glucose = page.getByLabel('Glucose value')
  const user = account()
  async function fillCredentials() {
    await page.getByLabel('Email address').fill(user.email)
    await page.locator('#password').fill(user.password)
  }
  async function checkWidth(width) {
    await page.setViewportSize({ width, height: 844 })
    assert.ok(await page.locator('html').evaluate(element => element.scrollWidth <= element.clientWidth))
  }

  await page.goto(config.origin)
  await link('Create an account').click()
  await page.getByLabel('Name', { exact: true }).fill(user.name)
  await fillCredentials()
  await button('Show password').click()
  await expect(page.locator('#password')).toHaveAttribute('type', 'text')
  await button('Create account').click()
  await expect(page.getByRole('status')).toHaveText('Account created. Please sign in.')
  await fillCredentials()
  await button('Sign in').click()
  await expect(page.getByText('0 of 4 logged')).toBeVisible()
  await page.reload()
  await expect(page.getByText('No readings yet.', { exact: false })).toBeVisible()
  await link('Reports').click()
  await expect(page.getByText('No readings for this period yet.')).toBeVisible()
  await expect(page.locator('.report-summary')).toContainText('—')
  await expect(page.locator('.plot')).toHaveCount(0)
  await link('Open daily log').click()
  await checkWidth(320)
  await button('Add reading').focus()
  await page.keyboard.press('Enter')
  await expect(glucose).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button('Add reading')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#slot')).toHaveValue('morning_fasting')
  await checkWidth(390)
  for (const [text, message] of [
    ['', 'Please enter'], ['12x', 'whole number'], ['100.5', 'whole number'],
    ['39', 'between 40 and 600'], ['601', 'between 40 and 600'],
  ]) {
    await glucose.fill(text)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('alert')).toContainText(message)
    await expect(glucose).toBeFocused()
    await expect(glucose).toHaveValue(text)
  }
  await glucose.fill('40')
  await page.locator('#date').fill('2026-10-16')
  await expect(page.getByRole('alert')).toHaveText('Date cannot be in the future.')
  await page.locator('#date').fill('2026-10-15')
  await expect(glucose).toHaveValue('40')
  await page.route('**/api/reports?*period=daily', route => route.fulfill({ status: 503 }), { times: 1 })
  await button('Save reading').click()
  await expect(page.getByText('Reading added.')).toBeVisible()
  await expect(page.getByText('Could not load', { exact: false })).toBeVisible()
  await button('Try again').click()
  await expect(page.getByText('1 of 4 logged')).toBeVisible()
  const points = page.locator('.point')
  await expect(points).toHaveCount(1)
  await expect(page.locator('.trend-line')).toHaveCount(0)
  await points.first().focus()
  await expect(page.locator('.tooltip')).toHaveText('15 Oct 2026 · 40.0 mg/dL · 1 reading')
  await page.keyboard.press('Escape')
  await expect(page.locator('.tooltip')).toHaveCount(0)
  await button('Add After dinner').click()
  await glucose.fill('600')
  await button('Save reading').click()
  await expect(page.getByText('2 of 4 logged')).toBeVisible()

  await button('After dinner actions').click()
  await button('Edit').click()
  await expect(glucose).toHaveValue('600')
  await expect(page.locator('option[value="morning_fasting"]')).toBeDisabled()
  await page.locator('#date').fill('2026-10-14')
  await expect(page.locator('option[value="morning_fasting"]')).toBeEnabled()
  await expect(glucose).toHaveValue('600')
  await button('Save changes').click()
  await expect(page.getByLabel('Selected date')).toHaveValue('2026-10-14')
  await expect(page.locator('.daily-mean')).toContainText('600.0')
  await button('Today').click()
  await expect(page.locator('.daily-mean')).toContainText('40.0')

  // Hold the previous day's response until the user has switched back.
  let release
  const pause = new Promise(resolve => { release = resolve })
  await page.route('**/api/reports?date=2026-10-14&period=daily', async route => {
    await pause
    await route.continue()
  }, { times: 1 })
  await button('Previous day').click()
  await expect(page.getByText('Loading readings…')).toBeVisible()
  await button('Today').click()
  release()
  await expect(page.locator('.daily-mean')).toContainText('40.0')
  await link('View reports').click()
  await expect(page.locator('.report-summary')).toContainText('320.0')
  await expect(points).toHaveCount(2)
  await expect(page.locator('.trend-line')).toHaveCount(1)
  await expect(points.first()).toHaveAttribute('aria-label', /14 Oct 2026 · 600.0/)
  await checkWidth(320)
  await link('Previous month').click()
  await expect(page.getByText('No readings for this period yet.')).toBeVisible()
  await link('Month to date').click()
  await page.locator('a.day-row').last().click()
  await expect(page.getByLabel('Selected date')).toHaveValue('2026-10-14')
  await button('After dinner actions').click()
  await button('Delete').click()
  await expect(button('Cancel')).toBeFocused()
  await button('Delete reading').click()
  await expect(page.getByText('0 of 4 logged')).toBeVisible()
  await button('Account for ' + user.name).click()
  await button('Log out').click()
  await expect(button('Sign in')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.readings')).toHaveCount(0)
  assert.deepEqual(errors, [])
})

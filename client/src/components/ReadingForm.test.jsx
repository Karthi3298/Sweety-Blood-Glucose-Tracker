// @vitest-environment jsdom
import { afterEach, beforeAll, expect, test, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { request } from '../api/request.js'
import ReadingForm from './ReadingForm.jsx'

vi.mock('../api/request.js', () => ({ request: vi.fn() }))

beforeAll(() => {
  // jsdom does not implement native modal focus management. Chrome tests cover it.
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

const date = '2026-10-15'
const slot = 'after_dinner'

function setup(edit = false) {
  const onSaved = vi.fn()
  const initial = edit ? { date, slot, id: 3, value: 131 } : { date, slot }
  render(<ReadingForm initial={initial} today={date} readings={edit ? [initial] : []}
    onSaved={onSaved} onClose={vi.fn()} />)
  const input = screen.getByLabelText('Glucose value')
  const save = screen.getByRole('button', { name: edit ? 'Save changes' : 'Save reading' })
  return { input, save, onSaved, user: userEvent.setup() }
}

test.each([
  [' ', 'Please enter a glucose value.'],
  ['120mg', 'Enter a whole number in mg/dL.'],
  ['100.5', 'Enter a whole number in mg/dL.'],
  ['601', 'Value must be between 40 and 600 mg/dL.'],
])('rejects "%s" without sending a request', async (text, message) => {
  const { input, save, user } = setup()
  await user.type(input, text)
  await user.click(save)
  expect(screen.getByRole('alert').textContent).toBe(message)
  expect(document.activeElement).toBe(input)
  expect(request).not.toHaveBeenCalled()
})

test('edit mode keeps the original slot available and prefills its value', () => {
  const { input } = setup(true)
  expect(input.value).toBe('131')
  expect(screen.getByLabelText('Time slot').value).toBe(slot)
  expect(screen.getByRole('option', { name: 'After dinner' }).disabled).toBe(false)
})

test('a simultaneous save keeps the typed value and marks the stale slot taken', async () => {
  const message = 'You already have an After dinner reading for this date.'
  request.mockRejectedValueOnce({ field: 'slot', message }).mockResolvedValueOnce([{ slot, id: 8 }])
  const { input, save, onSaved, user } = setup()
  await user.type(input, '131')
  await user.click(save)
  expect((await screen.findByRole('alert')).textContent).toBe(message)
  expect(input.value).toBe('131')
  expect(screen.getByRole('option', { name: 'After dinner (taken)' }).disabled).toBe(true)
  expect(onSaved).not.toHaveBeenCalled()
})

test('submits a JSON number once and announces success', async () => {
  request.mockResolvedValueOnce({ id: 4 })
  const { input, save, onSaved, user } = setup()
  await user.type(input, '131')
  await user.click(save)
  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(date, 'Reading added.'))
  expect(request).toHaveBeenCalledTimes(1)
  expect(request).toHaveBeenCalledWith('/readings', { method: 'POST', data: { date, slot, value: 131 } })
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { validateContact } from './contactValidation.js'

test('rejects empty required contact fields', () => {
  const { errors } = validateContact({ name: '', email: '', inquiryType: '', message: '' })
  assert.ok(errors.name)
  assert.ok(errors.email)
  assert.ok(errors.inquiryType)
  assert.ok(errors.message)
})

test('trim and accepts valid international name and message', () => {
  const { errors, values } = validateContact({
    name: '  Suhaib Mustafe  ',
    email: 'person@example.com',
    inquiryType: 'Project Inquiry',
    message: 'I would like to discuss a new project.',
  })
  assert.deepEqual(errors, {})
  assert.equal(values.name, 'Suhaib Mustafe')
})

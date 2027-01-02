import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import nodemailer from 'nodemailer'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/suhaib_portfolio_test'
const { app } = await import('../src/app.js')
const { contactSchema } = await import('../src/validators/contactValidator.js')
const { escapeHtml } = await import('../src/templates/contactNotification.js')
const { calculateNextRetry } = await import('../src/services/emailService.js')

test('accepts valid contact shape', () => {
  const result = contactSchema.safeParse({
    name: 'Ahmed Mohamed',
    email: 'Ahmed@Example.com',
    inquiryType: 'Web Development',
    message: 'I would like to discuss a website project.',
  })
  assert.equal(result.success, true)
  assert.equal(result.data.email, 'ahmed@example.com')
})

test('rejects missing and unsupported fields', async () => {
  const missing = await request(app).post('/api/contact').send({
    email: 'bad',
    inquiryType: 'Unknown',
    message: 'short',
  })
  assert.equal(missing.status, 422)

  const unexpected = await request(app).post('/api/contact').send({
    name: 'Ahmed Mohamed',
    email: 'ahmed@example.com',
    inquiryType: 'General Question',
    message: 'This is a valid message.',
    status: 'replied',
  })
  assert.equal(unexpected.status, 422)
})

test('rejects unsupported content type', async () => {
  const response = await request(app).post('/api/contact').type('text').send('hello')
  assert.equal(response.status, 415)
})

test('honeypot protection returns success without storage', async () => {
  const response = await request(app).post('/api/contact').send({
    name: 'Ahmed Mohamed',
    email: 'ahmed@example.com',
    inquiryType: 'General Question',
    message: 'This is a valid message.',
    website: 'http://spam.example',
  })
  assert.equal(response.status, 200)
  assert.equal(response.body.success, true)
})

test('database unavailable contact submission is 503', async () => {
  const response = await request(app).post('/api/contact').send({
    name: 'Ahmed Mohamed',
    email: 'ahmed@example.com',
    inquiryType: 'General Question',
    message: 'This is a valid message.',
  })
  assert.equal(response.status, 503)
})

test('message listing is unauthorized', async () => {
  const response = await request(app).get('/api/messages')
  assert.equal(response.status, 404)
})

test('visitor values are safely HTML escaped', () => {
  assert.equal(escapeHtml('<b>"test" & \'x\'</b>'), '&lt;b&gt;&quot;test&quot; &amp; &#039;x&#039;&lt;/b&gt;')
})

test('retry schedule uses 1, 5, and 15 minutes', () => {
  const now = Date.now()
  assert.equal(calculateNextRetry(1, 4, now).getTime(), now + 60 * 1000)
  assert.equal(calculateNextRetry(2, 4, now).getTime(), now + 5 * 60 * 1000)
  assert.equal(calculateNextRetry(3, 4, now).getTime(), now + 15 * 60 * 1000)
  assert.equal(calculateNextRetry(4, 4, now), null)
})

test('mocked SMTP transport is accepted', async () => {
  const transport = nodemailer.createTransport({ jsonTransport: true })
  const result = await transport.sendMail({
    from: 'sender@example.com',
    to: 'receiver@example.com',
    subject: 'Test',
    text: 'Test',
  })
  assert.ok(result.messageId)
})

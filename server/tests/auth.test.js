import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/suhaib_portfolio_test'
const { app } = await import('../src/app.js')
const { validatePassword, hashToken } = await import('../src/services/authService.js')

test('unauthenticated admin access is rejected', async () => {
  const response = await request(app).get('/api/admin/dashboard')
  assert.equal(response.status, 401)
  assert.equal(response.body.success, false)
})

test('login reports database availability safely', async () => {
  const response = await request(app).post('/api/auth/login').send({
    email: 'owner@example.com',
    password: 'NotTheRealPassword1!',
  })
  assert.equal(response.status, 503)
  assert.equal(response.body.message, 'Authentication is temporarily unavailable.')
})

test('password strength validation rejects weak passwords', () => {
  assert.equal(validatePassword('weak'), false)
  assert.equal(validatePassword('StrongPassword1!'), true)
})

test('refresh tokens are hashed without reversible storage', () => {
  const hash = hashToken('opaque-token-value')
  assert.equal(hash.length, 64)
  assert.notEqual(hash, 'opaque-token-value')
})

test('public API does not expose private message routes', async () => {
  const response = await request(app).get('/api/public/messages')
  assert.equal(response.status, 404)
})

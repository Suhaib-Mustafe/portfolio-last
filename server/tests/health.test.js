import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/suhaib_portfolio_test'
const { app } = await import('../src/app.js')

test('GET /api/health returns standard success response', async () => {
  const response = await request(app).get('/api/health')
  assert.equal(response.status, 200)
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.status, 'ok')
  assert.ok(!Number.isNaN(Date.parse(response.body.data.timestamp)))
})

test('GET /api/ready returns 503 when database is unavailable', async () => {
  const response = await request(app).get('/api/ready')
  assert.equal(response.status, 503)
  assert.equal(response.body.success, false)
})

test('unknown route returns JSON 404', async () => {
  const response = await request(app).get('/api/unknown')
  assert.equal(response.status, 404)
  assert.equal(response.body.success, false)
  assert.equal(response.body.message, 'Route not found')
})

test('invalid JSON returns 400', async () => {
  const response = await request(app)
    .post('/api/contact')
    .set('Content-Type', 'application/json')
    .send('{"name":')
  assert.equal(response.status, 400)
  assert.equal(response.body.success, false)
  assert.equal(response.body.message, 'Invalid JSON')
})

test('allows configured CORS origin', async () => {
  const response = await request(app)
    .get('/api/health')
    .set('Origin', 'http://localhost:5173')
  assert.equal(response.status, 200)
  assert.equal(response.headers['access-control-allow-origin'], 'http://localhost:5173')
})

test('rejects disallowed CORS origin', async () => {
  const response = await request(app)
    .get('/api/health')
    .set('Origin', 'https://untrusted.example')
  assert.equal(response.status, 403)
  assert.equal(response.body.message, 'Origin is not allowed')
})

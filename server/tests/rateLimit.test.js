import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import { createRateLimiter } from '../src/middleware/rateLimiter.js'

test('rate limiter returns 429 after configured limit', async () => {
  const app = express()
  app.use(createRateLimiter({ windowMs: 60000, limit: 1 }))
  app.get('/test', (req, res) => res.json({ success: true }))

  assert.equal((await request(app).get('/test')).status, 200)
  const limited = await request(app).get('/test')
  assert.equal(limited.status, 429)
  assert.equal(limited.body.success, false)
})

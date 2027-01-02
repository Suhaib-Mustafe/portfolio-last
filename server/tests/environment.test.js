import test from 'node:test'
import assert from 'node:assert/strict'
import { validateEnvironment } from '../src/config/environment.js'

test('accepts valid environment configuration', () => {
  const env = validateEnvironment({
    NODE_ENV: 'development',
    PORT: '5000',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/suhaib_portfolio',
    CLIENT_URL: 'http://localhost:5173',
    ALLOWED_ORIGINS: 'http://localhost:5173,http://127.0.0.1:5173',
  })
  assert.equal(env.PORT, 5000)
  assert.deepEqual(env.allowedOrigins, ['http://localhost:5173', 'http://127.0.0.1:5173'])
})

test('rejects invalid port', () => {
  assert.throws(() => validateEnvironment({
    NODE_ENV: 'development',
    PORT: '70000',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/suhaib_portfolio',
  }), /Invalid environment configuration/)
})

test('rejects unsupported environment', () => {
  assert.throws(() => validateEnvironment({
    NODE_ENV: 'staging',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/suhaib_portfolio',
  }), /Invalid environment configuration/)
})

test('rejects non-MongoDB URI', () => {
  assert.throws(() => validateEnvironment({
    NODE_ENV: 'development',
    MONGODB_URI: 'postgres://localhost/database',
  }), /Invalid environment configuration/)
})

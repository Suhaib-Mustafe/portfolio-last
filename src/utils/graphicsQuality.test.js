import test from 'node:test'
import assert from 'node:assert/strict'
import { detectQuality, normaliseQuality } from './graphicsQuality.js'

test('normalises only supported graphics quality levels', () => {
  assert.equal(normaliseQuality('low'), 'LOW')
  assert.equal(normaliseQuality('STATIC'), 'STATIC')
  assert.equal(normaliseQuality('ultra'), null)
})

test('adapts graphics conservatively for low-power and reduced-motion devices', () => {
  assert.equal(detectQuality({ cores: 4, memory: 8, width: 1440 }), 'LOW')
  assert.equal(detectQuality({ cores: 8, memory: 8, width: 390 }), 'LOW')
  assert.equal(detectQuality({ cores: 8, memory: 16, width: 1440 }), 'MEDIUM')
  assert.equal(detectQuality({ cores: 16, memory: 16, width: 1440 }), 'HIGH')
  assert.equal(detectQuality({ cores: 16, memory: 16, width: 1440, reducedMotion: true }), 'STATIC')
})

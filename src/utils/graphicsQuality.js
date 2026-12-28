export const QUALITY_LEVELS = ['HIGH', 'MEDIUM', 'LOW', 'STATIC']

export function normaliseQuality(value) {
  const upper = String(value || '').toUpperCase()
  return QUALITY_LEVELS.includes(upper) ? upper : null
}

export function detectQuality({ cores = 8, memory = 8, width = 1440, reducedMotion = false } = {}) {
  if (reducedMotion) return 'STATIC'
  if (width <= 768 || cores <= 4 || memory <= 4) return 'LOW'
  if (cores <= 8 || memory <= 8) return 'MEDIUM'
  return 'HIGH'
}

export function readGraphicsQuality() {
  if (typeof window === 'undefined') return null
  return normaliseQuality(localStorage.getItem('suhaib-graphics-quality'))
}

export function writeGraphicsQuality(value) {
  const quality = normaliseQuality(value)
  if (!quality) return false
  if (typeof window !== 'undefined') localStorage.setItem('suhaib-graphics-quality', quality)
  return true
}

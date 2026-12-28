import { degToRad, lerp, smootherstep, clamp } from './math.js'

export const HINGE = Object.freeze([0, .2, -.82])
export const CLOSED = Math.PI / 2
export const OPEN = CLOSED - degToRad(110)

export function phase(value, start, end) {
  return smootherstep(Number.isFinite(value) ? value : 0, start, end)
}

export function hingeAngle(progress) {
  return lerp(CLOSED, OPEN, phase(progress, .25, .75))
}

export function sampleOpening(p, result = {}) {
  result.angle = hingeAngle(p)
  result.keys = phase(p, .45, .75)
  result.power = phase(p, .6, .85)
  result.logo = phase(p, .7, .81)
  result.name = phase(p, .81, .91)
  result.title = phase(p, .87, .96)
  result.glint = phase(p, .09, .27)
  return result
}

// The App scroll controller writes once per scroll frame. The rig and lid
// consume the same sample, including after a lazy mount or a restored page.
export const timeline = { chapter: 0, remaining: 0, reduced: false }

export function mapScroll(y, distance, total, reduced) {
  const ratio = (value, span) => clamp(value / Math.max(1, span), 0, 1)
  timeline.reduced = reduced
  timeline.chapter = reduced ? 1 : ratio(y, distance)
  timeline.remaining = ratio(y - distance, total - distance)
  return ratio(y, total)
}

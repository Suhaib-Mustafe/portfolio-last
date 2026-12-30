import { clamp } from './math.js'
import { certifications } from '../data/journey.js'

export function phase(value, start, end) {
  const x = clamp(((Number.isFinite(value) ? value : 0) - start) / (end - start), 0, 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

// Scroll lengths are expressed in viewport heights (svh) of native document travel.
// Certifications are skipped entirely while no credential is published.
const BASE = [
  { id: 'entry', label: 'Entering', length: 220, nav: false },
  { id: 'about', label: 'About', length: 110, number: '02' },
  { id: 'skills', label: 'Skills', length: 170, number: '03' },
  { id: 'services', label: 'Services', length: 150, number: '04' },
  { id: 'projects', label: 'Projects', length: 390, number: '05', projectCount: 3 },
  { id: 'journey', label: 'Journey', length: 170, number: '06' },
  { id: 'credentials', label: 'Credentials', length: 130, number: '07', optional: true },
  { id: 'return', label: 'Studio', length: 220, nav: false },
  { id: 'contact', label: 'Contact', length: 120, number: '08' },
  { id: 'ending', label: 'Ending', length: 100, nav: false },
]

export function buildChapters(certificateCount = certifications.length) {
  const list = BASE.filter((chapter) => !chapter.optional || certificateCount > 0)
  const total = list.reduce((sum, chapter) => sum + chapter.length, 0)
  let cursor = 0
  return list.map((chapter) => {
    const start = cursor / total
    cursor += chapter.length
    const end = cursor / total
    return { ...chapter, start, end, lengthFraction: chapter.length / total }
  })
}

export const CHAPTERS = buildChapters(certifications.length)
export const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, chapter]))
export const TOTAL_LENGTH = CHAPTERS.reduce((sum, chapter) => sum + chapter.length, 0)

// Screen-space timing constants shared by the 3D studio, laptop and camera rig.
export const ENTRY = Object.freeze({
  stabilize: [0, 0.15],
  approach: [0.15, 0.35],
  align: [0.35, 0.6],
  expand: [0.6, 0.78],
  portal: [0.78, 0.9],
  reveal: [0.9, 1],
  swap: 0.8,
})

export const RETURN = Object.freeze({
  settle: [0, 0.12],
  framed: [0.12, 0.26],
  pull: [0.26, 0.56],
  desk: [0.56, 0.82],
  restore: [0.82, 1],
  swap: 0.2,
})

export function inChapters(range) {
  const chapter = CHAPTER_MAP[range]
  return chapter ? [chapter.start, chapter.end] : [0, 0]
}

export function rangeOf(id) {
  return CHAPTER_MAP[id] || { id, start: 0, end: 0, length: 0 }
}

// Mutable, render-loop friendly store. HTML derives discrete UI state from it,
// React Three Fiber reads it inside useFrame without triggering React updates.
export const world = {
  scroll: 0,
  active: 'entry',
  index: 0,
  local: 0,
  project: 0,
  projectLocal: 0,
  reduced: false,
  mounted: false,
}

export function chapterAt(scroll) {
  const s = clamp(Number.isFinite(scroll) ? scroll : 0, 0, 1)
  for (let i = 0; i < CHAPTERS.length; i++) {
    const chapter = CHAPTERS[i]
    const isLast = i === CHAPTERS.length - 1
    if (s < chapter.end || isLast) {
      const span = Math.max(1e-6, chapter.end - chapter.start)
      const local = clamp((s - chapter.start) / span, 0, 1)
      return { chapter, index: i, local }
    }
  }
  return { chapter: CHAPTERS[0], index: 0, local: 0 }
}

export function updateWorld(scrollY, worldStart, travel, reduced) {
  world.reduced = Boolean(reduced)
  if (reduced || !Number.isFinite(scrollY) || !(travel > 0)) {
    world.scroll = 0
    world.active = 'entry'
    world.index = 0
    world.local = 0
    world.project = 0
    world.projectLocal = 0
    return world
  }
  world.scroll = clamp((scrollY - worldStart) / travel, 0, 1)
  const { chapter, index, local } = chapterAt(world.scroll)
  world.active = chapter.id
  world.index = index
  world.local = local
  if (chapter.id === 'projects') {
    const span = local * (chapter.projectCount || 1)
    const pIndex = Math.min((chapter.projectCount || 1) - 1, Math.floor(span))
    world.project = Math.max(0, pIndex)
    world.projectLocal = clamp(span - world.project, 0, 1)
  } else {
    world.project = 0
    world.projectLocal = 0
  }
  return world
}

export function localOf(id, scroll = world.scroll) {
  const chapter = CHAPTER_MAP[id]
  if (!chapter) return 0
  const span = Math.max(1e-6, chapter.end - chapter.start)
  return clamp((scroll - chapter.start) / span, 0, 1)
}

export function chapterProgress(id, local = world.scroll) {
  const chapter = CHAPTER_MAP[id]
  if (!chapter) return 0
  return clamp((local - chapter.start) / Math.max(1e-6, chapter.end - chapter.start), 0, 1)
}

// Digital world is on screen only between the laptop-screen portal and the return portal.
export function digitalActive(scroll = world.scroll) {
  if (world.reduced) return false
  const entry = localOf('entry', scroll)
  const back = localOf('return', scroll)
  return entry >= ENTRY.swap && back < RETURN.swap
}

// Overall presence (0..1) of the digital world for fades and portal lighting.
export function digitalPresence(scroll = world.scroll) {
  const entry = localOf('entry', scroll)
  const back = localOf('return', scroll)
  if (entry <= 0) return 0
  const entering = phase(entry, ENTRY.swap - 0.04, ENTRY.portal[1])
  const leaving = 1 - phase(back, RETURN.settle[0], RETURN.swap)
  return Math.min(entering, leaving)
}

// How much the laptop screen should show the digital wallpaper instead of the identity screen.
export function screenMorph(scroll = world.scroll) {
  const entry = localOf('entry', scroll)
  const back = localOf('return', scroll)
  if (world.reduced) return 0
  const entering = phase(entry, 0.54, 0.735)
  const leaving = 1 - phase(back, RETURN.desk[0] + 0.12, RETURN.restore[0])
  return Math.min(entering, leaving)
}

// Warm ending light + monitor emphasis.
export function endingStrength(scroll = world.scroll) {
  return phase(localOf('ending', scroll), 0.05, 0.6)
}

export function contactStrength(scroll = world.scroll) {
  const local = localOf('contact', scroll)
  return Math.min(phase(local, 0.12, 0.55), 1 - phase(localOf('ending', scroll), 0, 0.22))
}

export function navChapters() {
  const list = CHAPTERS.filter((chapter) => chapter.nav !== false).map((chapter) => ({
    id: chapter.id,
    number: chapter.number,
    label: chapter.label,
  }))
  return [{ id: 'top', number: '01', label: 'Studio' }, ...list]
}

export function getWorldGeometry() {
  if (typeof document === 'undefined') return { worldStart: 0, travel: 0, static: true }
  const track = document.querySelector('.world-track')
  const stage = document.querySelector('.world-stage')
  if (!track || !stage) return { worldStart: 0, travel: 0, static: true }
  const isStatic = track.dataset.mode === 'static' || track.classList.contains('is-static')
  if (isStatic) return { worldStart: track.offsetTop, travel: 0, static: true }
  return {
    worldStart: track.offsetTop,
    travel: Math.max(0, track.offsetHeight - stage.offsetHeight),
    static: false,
  }
}

export function chapterScrollTop(id, project = null, extraLocal = 0) {
  if (typeof document === 'undefined') return 0
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const geometry = getWorldGeometry()
  if (id === 'top') return 0
  if (geometry.static || reduced || !(geometry.travel > 0)) {
    const target = document.getElementById(id)
    if (!target) return 0
    return Math.max(0, target.getBoundingClientRect().top + window.scrollY - 12)
  }
  if (id === 'studio') {
    return geometry.worldStart + (rangeOf('return').end * geometry.travel)
  }
  const chapter = CHAPTER_MAP[id]
  if (!chapter) return geometry.worldStart
  let fraction = chapter.start + extraLocal * (chapter.end - chapter.start)
  if (id === 'projects' && Number.isInteger(project) && project >= 0) {
    const count = chapter.projectCount || 3
    fraction = chapter.start + ((project + 0.55) / count) * (chapter.end - chapter.start)
  }
  return Math.max(0, geometry.worldStart + fraction * geometry.travel)
}

export function scrollToChapter(id, { project = null, instant = false } = {}) {
  if (typeof window === 'undefined') return
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const top = id === 'top' ? 0 : chapterScrollTop(id, project, ANCHOR_LOCAL[id] ?? 0)
  window.scrollTo({ top, behavior: instant || reduced ? 'auto' : 'smooth' })
  if (id === 'top') {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)
  } else if (CHAPTER_MAP[id]) {
    window.history.replaceState(null, '', `#${id}`)
  }
}

// "Back to Top" returns to the studio opening and resets transient chapter UI.
export function resetExperience({ instant = false } = {}) {
  scrollToChapter('top', { instant })
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('experience-reset'))
}

// Suggested landing local progress for anchors so chapter content is already readable.
export const ANCHOR_LOCAL = {
  about: 0.08,
  skills: 0.22,
  services: 0.22,
  projects: 0.19,
  journey: 0.25,
  credentials: 0.08,
  contact: 0.6,
}

export function screenDistances(width, height, fov, aspect, result = {}) {
  const tangent = Math.tan(fov * Math.PI / 360)
  result.verticalDistance = height / (2 * tangent)
  result.horizontalDistance = width / (2 * tangent * aspect)
  result.fit = Math.max(result.verticalDistance, result.horizontalDistance)
  result.cover = Math.min(result.verticalDistance, result.horizontalDistance)
  return result
}

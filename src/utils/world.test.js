import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CHAPTERS, CHAPTER_MAP, ENTRY, RETURN, chapterAt, updateWorld, world,
  localOf, digitalActive, screenMorph, buildChapters, navChapters,
} from './world.js'

test('chapters cover the whole travel without gaps and skip empty certifications', () => {
  assert.ok(CHAPTERS.length >= 8)
  assert.equal(CHAPTERS[0].id, 'entry')
  assert.equal(CHAPTERS[0].start, 0)
  assert.equal(CHAPTERS.at(-1).end, 1)
  for (let i = 1; i < CHAPTERS.length; i++) {
    assert.ok(Math.abs(CHAPTERS[i].start - CHAPTERS[i - 1].end) < 1e-12)
  }
  assert.equal(CHAPTER_MAP.credentials, undefined)
  const withCredentials = buildChapters(2)
  assert.ok(withCredentials.some((chapter) => chapter.id === 'credentials'))
  assert.ok(withCredentials.at(-1).end === 1)
  assert.ok(withCredentials.length === CHAPTERS.length + 1)
  assert.ok(navChapters().every((item) => item.id && item.label))
})

test('chapter progress is monotonic, clamped and reversible', () => {
  updateWorld(-500, 1000, 1000, false)
  assert.equal(world.active, 'entry')
  assert.equal(world.local, 0)
  updateWorld(1500, 1000, 1000, false)
  assert.equal(world.scroll, 0.5)
  const mid = chapterAt(0.5)
  updateWorld(1000, 1000, 1000, false)
  assert.equal(world.scroll, 0)
  assert.equal(chapterAt(2).chapter.id, 'ending')
  assert.equal(chapterAt(NaN).local, 0)
  assert.ok(mid.local >= 0 && mid.local <= 1)
})

test('projects subdivide into three reversible presentations', () => {
  const range = CHAPTER_MAP.projects
  const span = range.end - range.start
  for (let i = 0; i < 3; i++) {
    const s = range.start + span * ((i + 0.5) / 3)
    const { chapter, local } = chapterAt(s)
    assert.equal(chapter.id, 'projects')
    const s3 = local * 3
    const index = Math.min(2, Math.floor(s3))
    assert.equal(index, i)
  }
  const scroll = range.end - 1e-9
  updateWorld(scroll * 1000 + 1000, 1000, 1000, false)
  assert.equal(world.active, 'projects')
  assert.equal(world.project, 2)
  assert.ok(world.projectLocal > 0.99)
})

test('digital portal opens at entry swap and closes at return swap', () => {
  const entry = CHAPTER_MAP.entry
  const back = CHAPTER_MAP.return
  const justBefore = entry.start + (entry.end - entry.start) * (ENTRY.swap - 0.01)
  const justAfter = entry.start + (entry.end - entry.start) * (ENTRY.swap + 0.01)
  updateWorld(justBefore * 1000 + 1000, 1000, 1000, false)
  assert.equal(digitalActive(), false)
  updateWorld(justAfter * 1000 + 1000, 1000, 1000, false)
  assert.equal(digitalActive(), true)
  const stillIn = back.start + (back.end - back.start) * (RETURN.swap - 0.01)
  const backOut = back.start + (back.end - back.start) * (RETURN.swap + 0.01)
  updateWorld(stillIn * 1000 + 1000, 1000, 1000, false)
  assert.equal(digitalActive(), true)
  updateWorld(backOut * 1000 + 1000, 1000, 1000, false)
  assert.equal(digitalActive(), false)
})

test('laptop screen morphs to the digital wallpaper and returns', () => {
  const entry = CHAPTER_MAP.entry
  const back = CHAPTER_MAP.return
  world.reduced = false
  updateWorld((entry.start + (entry.end - entry.start) * 0.99) * 1000 + 1000, 1000, 1000, false)
  assert.ok(screenMorph() > 0.99)
  updateWorld((back.start + (back.end - back.start) * 0.01) * 1000 + 1000, 1000, 1000, false)
  assert.ok(screenMorph() > 0.99)
  updateWorld((back.start + (back.end - back.start) * 0.99) * 1000 + 1000, 1000, 1000, false)
  assert.equal(screenMorph(), 0)
  const before = localOf('entry', entry.start)
  assert.equal(before, 0)
})

test('reduced motion collapses world state to the studio', () => {
  updateWorld(5000, 0, 1000, true)
  assert.equal(world.scroll, 0)
  assert.equal(world.active, 'entry')
  assert.equal(digitalActive(), false)
  assert.equal(screenMorph(), 0)
})


import { screenDistances } from './world.js'
test('fit contains the display and cover fills the viewport in both orientations',()=>{
  for (const aspect of [.45,1,1.6,2.2]) {
    const d = screenDistances(2.78,1.616,34,aspect)
    for (const side of [d.horizontalDistance,d.verticalDistance]) {
      assert.ok(d.fit>=side && d.cover<=side)
    }
    assert.ok(Math.abs(d.horizontalDistance*aspect/d.verticalDistance-2.78/1.616)<1e-8)
  }
})

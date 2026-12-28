import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  CHAPTERS, CHAPTER_MAP, TOTAL_LENGTH, ENTRY, updateWorld, world, localOf, phase,
  scrollToChapter, digitalPresence, endingStrength, contactStrength,
} from '../../utils/world'
import { certifications } from '../../data/journey'
import AboutPanel from './panels/AboutPanel'
import SkillsPanel from './panels/SkillsPanel'
import ServicesPanel from './panels/ServicesPanel'
import ProjectsPanel from './panels/ProjectsPanel'
import JourneyPanel from './panels/JourneyPanel'
import CredentialsPanel from './panels/CredentialsPanel'
import ContactPanel from './panels/ContactPanel'
import EndingPanel from './panels/EndingPanel'

export default function WorldExperience({ fallback }) {
  const [reduced, setReduced] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ))
  const [frame, setFrame] = useState({ active: 'entry', aboutPeek: false, project: 0 })
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const rafRef = useRef(0)
  const staticMode = fallback || reduced

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(motion.matches)
    motion.addEventListener?.('change', onChange)
    return () => motion.removeEventListener?.('change', onChange)
  }, [])

  // Central scroll controller for the cinematic world.
  useLayoutEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return undefined

    if (staticMode) {
      track.dataset.mode = 'static'
      stage.dataset.mode = 'static'
      updateWorld(0, 0, 0, true)
      for (const chapter of CHAPTERS) stage.style.removeProperty(`--p-${chapter.id}`)
      stage.style.setProperty('--veil', '0')
      stage.style.setProperty('--entry-cue', '0')
      stage.style.setProperty('--entry-blend', '0')
      window.dispatchEvent(new CustomEvent('world-chapter', { detail: 'entry' }))
      return undefined
    }

    track.dataset.mode = 'cinematic'
    stage.dataset.mode = 'cinematic'
    let previous = { active: '', aboutPeek: false, project: -1 }

    const apply = () => {
      const worldStart = track.offsetTop
      const travel = Math.max(1, track.offsetHeight - stage.offsetHeight)
      updateWorld(window.scrollY, worldStart, travel, false)

      for (const chapter of CHAPTERS) {
        stage.style.setProperty(`--p-${chapter.id}`, localOf(chapter.id, world.scroll).toFixed(4))
      }
      stage.style.setProperty('--world-progress', world.scroll.toFixed(5))
      stage.style.setProperty('--entry', localOf('entry', world.scroll).toFixed(4))
      stage.style.setProperty('--return', localOf('return', world.scroll).toFixed(4))
      stage.style.setProperty('--contact', contactStrength().toFixed(4))
      stage.style.setProperty('--ending', endingStrength().toFixed(4))
      stage.style.setProperty('--digital', digitalPresence().toFixed(4))

      const entry = localOf('entry', world.scroll)
      const back = localOf('return', world.scroll)
      const cue = Math.min(phase(entry, 0.01, 0.09), 1 - phase(entry, 0.2, 0.34))
      const veil = Math.max(
        phase(entry, 0.76, 0.8) * (1 - phase(entry, 0.8, 0.9)),
        phase(back, 0.12, 0.2) * (1 - phase(back, 0.2, 0.3)),
      )
      const blend = Math.min(phase(entry, 0.56, 0.76), 1 - phase(entry, 0.9, 1))
      stage.style.setProperty('--entry-cue', cue.toFixed(4))
      stage.style.setProperty('--veil', veil.toFixed(4))
      stage.style.setProperty('--entry-blend', blend.toFixed(4))
      stage.dataset.chapter = world.active

      const aboutPeek = world.active === 'entry' && entry >= ENTRY.reveal[0]
      const project = world.project
      if (previous.active !== world.active || previous.aboutPeek !== aboutPeek || previous.project !== project) {
        const activeChanged = previous.active !== world.active
        previous = { active: world.active, aboutPeek, project }
        setFrame({ active: world.active, aboutPeek, project })
        if (activeChanged) window.dispatchEvent(new CustomEvent('world-chapter', { detail: world.active }))
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('orientationchange', onScroll)

    // Direct deep links and mid-page refreshes: honour the hash once on mount.
    const hash = decodeURIComponent(window.location.hash.replace('#', ''))
    if (hash && (CHAPTER_MAP[hash] || hash === 'top') && window.scrollY < 4) {
      requestAnimationFrame(() => scrollToChapter(hash, { instant: true }))
    }

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('orientationchange', onScroll)
    }
  }, [staticMode])

  // Route in-page anchors through the cinematic controller.
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target.closest?.('a[href^="#"]')
      if (!anchor) return
      const id = decodeURIComponent(anchor.getAttribute('href').slice(1))
      if (!id) return
      if (staticMode) return
      if (id === 'top' || CHAPTER_MAP[id]) {
        event.preventDefault()
        scrollToChapter(id)
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [staticMode])

  const active = staticMode ? null : frame.active
  const show = (id) => staticMode || active === id
  const aboutVisible = staticMode || active === 'about' || (active === 'entry' && frame.aboutPeek)

  return (
    <div
      ref={trackRef}
      className={`world-track${staticMode ? ' is-static' : ''}`}
      data-mode={staticMode ? 'static' : 'cinematic'}
      style={{ '--world-total': TOTAL_LENGTH }}
    >
      <div
        ref={stageRef}
        className={`world-stage${staticMode ? ' is-static' : ''}`}
        data-mode={staticMode ? 'static' : 'cinematic'}
        data-chapter="entry"
      >
        <div className="portal-blend" aria-hidden="true" />
        <div className="portal-veil" aria-hidden="true" />
        <div className="entry-cue" aria-hidden="true"><span>Scroll to enter</span></div>
        <AboutPanel visible={aboutVisible} />
        <SkillsPanel visible={show('skills')} />
        <ServicesPanel visible={show('services')} />
        <ProjectsPanel visible={show('projects')} projectIndex={frame.project} staticMode={staticMode} />
        <JourneyPanel visible={show('journey')} />
        {certifications.length > 0 && <CredentialsPanel visible={show('credentials')} items={certifications} />}
        <ContactPanel visible={show('contact')} />
        <EndingPanel visible={show('ending')} />
      </div>
    </div>
  )
}

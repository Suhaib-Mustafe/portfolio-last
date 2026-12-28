import { mapScroll, phase, timeline } from './utils/hinge'
import { useCallback, useEffect, useState } from 'react'
import Hero from './components/hero/Hero'
import Preloader from './components/common/Preloader'
import CustomCursor from './components/common/CustomCursor'
import WorldExperience from './components/world/WorldExperience'
import ChapterIndicator from './components/common/ChapterIndicator'
import './App.css'
import './styles/world.css'
import { Component } from 'react'
import PersistentExperience from './components/experience/PersistentExperience'

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() {}
  render() {
    if (this.state.failed) return <div className="app-error">The page could not finish loading. <button type="button" onClick={() => window.location.reload()}>Reload</button></div>
    return this.props.children
  }
}

function App() {
  const [ready, setReady] = useState(false)
  const [sceneFallback, setSceneFallback] = useState(false)
  const completePreloader = useCallback(() => setReady(true), [])
  useEffect(() => {
    const hero = document.getElementById('top')
    const stage = hero.querySelector('.opening-stage')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    const updateProgress = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const distance = hero.offsetHeight - stage.offsetHeight
        const progress = mapScroll(window.scrollY, distance, max, motion.matches)
        hero.style.setProperty('--intro', 1 - phase(timeline.chapter, .04, .26))
        // Hero interface fades once the scroll leaves the sticky opening so its
        // buttons do not sit over the full-viewport digital display.
        const track = document.querySelector('.world-track')
        const worldStage = document.querySelector('.world-stage')
        let leave = 0
        if (track && worldStage && track.dataset.mode !== 'static' && !motion.matches) {
          const start = track.offsetTop
          leave = Math.min(1, Math.max(0, (window.scrollY - start) / (worldStage.offsetHeight * 0.8)))
        }
        const reveal = phase(timeline.chapter, .88, .98) * (1 - phase(leave, 0.05, 0.75))
        hero.style.setProperty('--reveal', reveal.toFixed(4))
        hero.dataset.ready = String(timeline.chapter > .9 && reveal > .08)
        stage.style.opacity = String(1 - phase(leave, 0, .16))
        stage.inert = leave >= .16
        window.dispatchEvent(new CustomEvent('cinematic-progress', { detail: progress }))
      })
    }
    // Some mobile browsers restore before the sticky stage has its height.
    // Only recover a reload of this opening, never override a deep link.
    const key = 'midnight-opening'
    const save = () => {
      const distance = hero.offsetHeight - stage.offsetHeight
      const within = distance > 0 && scrollY <= distance
      sessionStorage.setItem(key, String(within ? scrollY / distance : 0))
    }
    const restore = () => {
      const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload'
      const fraction = Number(sessionStorage.getItem(key))
      if (reload && !location.hash && !motion.matches && scrollY === 0 && fraction > 0 && fraction <= 1) {
        window.scrollTo({top: fraction * (hero.offsetHeight - stage.offsetHeight), behavior:'instant'})
      }
      updateProgress()
    }
    window.addEventListener('pagehide', save)
    window.addEventListener('pageshow', restore)
    const observer = new ResizeObserver(updateProgress)
    observer.observe(hero)
    motion.addEventListener("change", updateProgress)
    restore()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      observer.disconnect()
      window.removeEventListener('pagehide', save)
      window.removeEventListener('pageshow', restore)
      motion.removeEventListener("change", updateProgress)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])
  return (
    <ErrorBoundary>
      <a className="skip-link" href="#about">Skip to content</a>
      <Preloader onComplete={completePreloader} />
      <CustomCursor />
      <PersistentExperience onFallbackChange={setSceneFallback} />
      <Hero ready={ready} />
      <WorldExperience fallback={sceneFallback} />
      <ChapterIndicator />
    </ErrorBoundary>
  )
}

export default App


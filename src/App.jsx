import { useCallback, useEffect, useState } from 'react'
import Hero from './components/hero/Hero'
import Preloader from './components/common/Preloader'
import CustomCursor from './components/common/CustomCursor'
import PortfolioSections from './components/sections/PortfolioSections'
import './App.css'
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
  const completePreloader = useCallback(() => setReady(true), [])
  useEffect(() => {
    let frame
    const updateProgress = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const progress = Math.min(1, Math.max(0, window.scrollY / max))
        window.dispatchEvent(new CustomEvent('cinematic-progress', { detail: progress }))
      })
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])
  return (
    <ErrorBoundary>
      <a className="skip-link" href="#top">Skip to content</a>
      <Preloader onComplete={completePreloader} />
      <CustomCursor />
      <PersistentExperience />
      <Hero ready={ready} />
      <PortfolioSections />
    </ErrorBoundary>
  )
}

export default App

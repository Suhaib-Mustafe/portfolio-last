import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import Navbar from '../layout/Navbar'
import HeroBackground from './HeroBackground'
import ScrollIndicator from './ScrollIndicator'

export default function Hero({ ready }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ready) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const fade = ref.current.querySelector('.navbar')?.animate(
      [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }
    )
    return () => fade?.cancel()
  }, [ready])

  useEffect(() => {
    const escape = (event) => {
      if (event.key === 'Escape') {
        window.dispatchEvent(new CustomEvent('studio-camera', { detail: 'STUDIO_HOME' }))
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  return (
    <main className="hero-section" id="top" ref={ref}>
      <Navbar />
      <div className="opening-stage">
        <HeroBackground />
        <a className="skip-experience" href="#about">Skip Experience</a>
        <div className="hero-content">
          <p className="hero-eyebrow">Suhaib.tech · The Midnight Studio</p>
          <h1 className="hero-title">
            <span className="title-mask"><span className="title-line title-line-first">Suhaib</span></span>
            <span className="title-mask title-mask-second"><span className="title-line title-line-second">Mustafe<span className="title-period">.</span></span></span>
          </h1>
          <p className="hero-subtitle">Software Developer &amp; AI Automation</p>
          <div className="hero-actions">
            <a className="primary-cta" href="#projects">
              Explore Projects <ArrowUpRight size={20} strokeWidth={2.2} />
            </a>
            <a className="secondary-cta" href="mailto:suhaybmustafe548@gmail.com">Get in touch</a>
          </div>
        </div>
        <ScrollIndicator />
      </div>
    </main>
  )
}

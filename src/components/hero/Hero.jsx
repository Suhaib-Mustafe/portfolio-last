import { useEffect, useRef } from 'react'
import gsap from 'gsap'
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
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
      timeline
        .from('.hero-background', { scale: 1.035, opacity: 0, duration: 1.25 })
        .from('.navbar', { y: -18, opacity: 0, duration: .65 }, '-=.85')
        .from('.hero-eyebrow', { y: 12, opacity: 0, duration: .55 }, '-=.35')
        .from('.title-line-first', { y: '110%', opacity: 0, duration: .75 }, '-=.25')
        .from('.title-line-second', { y: '110%', opacity: 0, duration: .75 }, '-=.55')
        .from('.title-period', { scale: 0, opacity: 0, duration: .35, ease: 'back.out(2)' }, '-=.25')
        .from('.hero-title', { opacity: 1, duration: .01 })
        .from('.hero-subtitle', { y: 12, opacity: 0, duration: .55 }, '-=.15')
        .from('.hero-actions', { y: 16, opacity: 0, duration: .55 }, '-=.30')
        .from('.scroll-indicator', { y: 10, opacity: 0, duration: .55 }, '-=.20')
    }, ref)
    return () => ctx.revert()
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
      <HeroBackground />
      <Navbar />
      <div className="hero-content">
        <p className="hero-eyebrow">The Midnight Studio</p>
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
    </main>
  )
}

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useSectionAnimation(scopeRef) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray(scopeRef.current?.querySelectorAll('.chapter')).forEach((chapter) => {
        gsap.from(chapter.querySelectorAll('.reveal'), {
          y: 28, opacity: 0, duration: .75, stagger: .07, ease: 'power3.out',
          scrollTrigger: { trigger: chapter, start: 'top 78%', once: true },
        })
      })
    }, scopeRef)
    return () => ctx.revert()
  }, [scopeRef])
}

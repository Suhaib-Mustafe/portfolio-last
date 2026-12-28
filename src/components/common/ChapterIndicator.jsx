import { useEffect, useState } from 'react'
import { navChapters } from '../../utils/world'

const chapters = navChapters()

function navIdFor(chapter) {
  if (chapter === 'entry' || chapter === 'return' || chapter === 'ending') return 'top'
  return chapter
}

export default function ChapterIndicator({ staticMode = false }) {
  const [active, setActive] = useState('top')
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(motion.matches)
    motion.addEventListener?.('change', onChange)
    return () => motion.removeEventListener?.('change', onChange)
  }, [])

  useEffect(() => {
    if (staticMode || reduced) {
      const observer = new IntersectionObserver((entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActive(visible.target.id)
      }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.5] })
      chapters.forEach(({ id }) => {
        const section = document.getElementById(id)
        if (section) observer.observe(section)
      })
      return () => observer.disconnect()
    }
    const onChapter = (event) => setActive(navIdFor(event.detail))
    window.addEventListener('world-chapter', onChapter)
    return () => window.removeEventListener('world-chapter', onChapter)
  }, [staticMode, reduced])

  return (
    <nav className="chapter-indicator" aria-label="Chapter navigation">
      {chapters.map(({ id, number, label }) => (
        <a
          href={`#${id}`}
          key={id}
          title={label}
          className={active === id ? 'active' : ''}
          aria-current={active === id ? 'location' : undefined}
        >
          <span>{number}</span><i aria-hidden="true" />
          <b>{label}</b>
        </a>
      ))}
    </nav>
  )
}

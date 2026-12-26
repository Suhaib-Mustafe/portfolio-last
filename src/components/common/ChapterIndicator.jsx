import { useEffect, useState } from 'react'

const chapters = [
  ['top', '01', 'Studio'],
  ['about', '02', 'About'],
  ['skills', '03', 'Skills'],
  ['services', '04', 'Services'],
  ['projects', '05', 'Projects'],
  ['journey', '06', 'Journey'],
  ['contact', '08', 'Contact'],
]

export default function ChapterIndicator() {
  const [active, setActive] = useState('top')
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActive(visible.target.id || 'top')
    }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, .2, .5] })
    chapters.forEach(([id]) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [])
  return (
    <nav className="chapter-indicator" aria-label="Chapter navigation">
      {chapters.map(([id, number, label]) => (
        <a href={`#${id}`} key={id} title={label} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined}>
          <span>{number}</span><i aria-hidden="true" />
          <b>{label}</b>
        </a>
      ))}
    </nav>
  )
}

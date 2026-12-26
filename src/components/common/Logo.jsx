export default function Logo({ compact = false }) {
  return (
    <a className="brand" href="#top" aria-label="Suhaib.tech home">
      <svg className="brand-mark" viewBox="0 0 76 58" role="img" aria-label="SM monogram">
        <defs>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe39d" />
            <stop offset=".5" stopColor="#ffcd75" />
            <stop offset="1" stopColor="#c58e38" />
          </linearGradient>
          <filter id="logoGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g fill="none" stroke="url(#gold)" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" filter="url(#logoGlow)">
          <path d="M34 7 8 22v10l26 16 18-11V16" />
          <path d="M8 22l26 15 18-11 16 10" />
          <path d="M52 26V8l16 10v32" />
        </g>
        <path className="logo-sweep" d="M4 44L64 5" stroke="rgba(255,255,255,.9)" strokeWidth="3" />
      </svg>
      {!compact && <span>Suhaib.tech</span>}
    </a>
  )
}

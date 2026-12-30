import background from '../../assets/midnight-studio.webp'

export default function HeroBackground() {
  return (
    <div className="hero-background">
      <img className="hero-fallback-image" src={background} alt="" fetchPriority="high" />
      <div className="hero-cinema-overlay" />
    </div>
  )
}

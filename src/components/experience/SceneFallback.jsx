import background from '../../assets/midnight-studio.webp'

export default function SceneFallback() {
  return <div className="scene-fallback" style={{ backgroundImage: `url(${background})` }} aria-hidden="true" />
}

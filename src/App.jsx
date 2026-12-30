import Hero from './components/hero/Hero'
import WorldExperience from './components/world/WorldExperience'
import './App.css'
import './styles/world.css'
import './styles/midnight.css'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#about">Skip to content</a>
      <Hero />
      <WorldExperience />
    </>
  )
}

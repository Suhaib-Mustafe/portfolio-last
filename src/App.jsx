import Hero from './components/hero/Hero'
import WorldExperience from './components/world/WorldExperience'
import './App.css'
import './styles/world.css'
import './styles/midnight.css'
import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { trackPublicEvent } from './services/analyticsService.js'

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<div className="app-loading">Loading admin...</div>}><AdminApp /></Suspense>} />
      <Route path="*" element={<PublicPortfolio />} />
    </Routes>
  )
}

function PublicPortfolio() {
  useEffect(() => {
    trackPublicEvent('page_view', { path: window.location.pathname })
  }, [])
  return (
    <>
      <a className="skip-link" href="#about">Skip to content</a>
      <Hero />
      <WorldExperience />
    </>
  )
}

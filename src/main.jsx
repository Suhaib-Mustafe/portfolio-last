import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/poppins/latin-300.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/poppins/latin-800.css'
import './styles/globals.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './admin/context/AuthProvider.jsx'
import { PublicContentProvider } from './context/PublicContentContext.jsx'

const publicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL?.trim()
if (publicSiteUrl) {
  const canonical = document.querySelector('link[rel="canonical"]') || document.createElement('link')
  canonical.setAttribute('rel', 'canonical')
  canonical.setAttribute('href', publicSiteUrl.replace(/\/$/, '') + window.location.pathname)
  if (!canonical.parentNode) document.head.appendChild(canonical)
  let ogUrl = document.querySelector('meta[property="og:url"]')
  if (ogUrl) ogUrl.setAttribute('content', publicSiteUrl.replace(/\/$/, '') + window.location.pathname)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PublicContentProvider>
          <App />
        </PublicContentProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

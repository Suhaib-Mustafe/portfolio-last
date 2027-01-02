import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/auth/me`, { credentials: 'include' })
      .then(async (response) => {
        if (response.ok) return response.json()
        const csrf = document.cookie.split('; ').find((item) => item.startsWith('csrf_token='))?.split('=')[1]
        if (!csrf) return null
        const refreshed = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'X-CSRF-Token': csrf },
        })
        if (!refreshed.ok) return null
        const restored = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/auth/me`, { credentials: 'include' })
        return restored.ok ? restored.json() : null
      })
      .then((data) => setAdmin(data?.data || null))
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false))
  }, [])

  return <AuthContext.Provider value={{ admin, setAdmin, loading }}>{children}</AuthContext.Provider>
}


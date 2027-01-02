const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
let refreshPromise = null

export function getCsrfToken() {
  return document.cookie.split('; ').find((item) => item.startsWith('csrf_token='))?.split('=')[1] || ''
}

export async function adminRequest(path, options = {}) {
  const method = options.method || 'GET'
  const headers = { ...(options.headers || {}) }
  if (method !== 'GET' && method !== 'HEAD') headers['X-CSRF-Token'] = getCsrfToken()
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })
  const data = await response.json().catch(() => null)
  if (response.status === 401 && !options._retried && path !== '/api/auth/refresh' && path !== '/api/auth/login') {
    const csrf = getCsrfToken()
    if (!refreshPromise) {
      refreshPromise = fetch(`${baseUrl}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': csrf },
      }).finally(() => { refreshPromise = null })
    }
    const refreshResponse = await refreshPromise
    if (refreshResponse.ok) {
      return adminRequest(path, { ...options, _retried: true })
    }
  }
  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed')
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

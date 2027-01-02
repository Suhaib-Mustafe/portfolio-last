const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
const sentEvents = new Set()

function getAnalyticsSession() {
  let session = sessionStorage.getItem('suhaib-analytics-session')
  if (!session) {
    session = crypto.randomUUID()
    sessionStorage.setItem('suhaib-analytics-session', session)
  }
  return session
}

export function trackPublicEvent(eventType, metadata = {}) {
  const key = `${eventType}:${metadata.path || ''}:${metadata.resourceId || ''}`
  if (sentEvents.has(key)) return
  sentEvents.add(key)
  const session = getAnalyticsSession()
  fetch(`${baseUrl}/api/public/analytics/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Analytics-Session': session,
    },
    body: JSON.stringify({ eventType, ...metadata }),
  }).catch(() => {})
}

import { apiConfig } from '../config/apiConfig'
import { apiRequest } from './apiClient'

export function isApiConfigured() {
  return Boolean(apiConfig.baseUrl)
}

export function submitContact(payload) {
  if (!isApiConfigured()) return Promise.reject(new Error('Contact API is not configured'))
  return apiRequest(`${apiConfig.baseUrl.replace(/\/$/, '')}${apiConfig.contactPath}`, {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: apiConfig.timeoutMs,
  })
}

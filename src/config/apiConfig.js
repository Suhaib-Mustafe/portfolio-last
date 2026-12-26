export const apiConfig = {
  baseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || '',
  contactPath: '/api/contact',
  timeoutMs: 15000,
}

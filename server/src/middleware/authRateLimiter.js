import { createRateLimiter } from './rateLimiter.js'
import { environment } from '../config/environment.js'

export const authRateLimiter = createRateLimiter({
  windowMs: environment.AUTH_LOGIN_WINDOW_MS,
  limit: environment.NODE_ENV === 'test' ? 10000 : environment.AUTH_LOGIN_LIMIT,
})

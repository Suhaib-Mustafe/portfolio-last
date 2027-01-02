import { rateLimit } from 'express-rate-limit'
import { environment } from '../config/environment.js'

export const contactRateLimiter = rateLimit({
  windowMs: environment.CONTACT_RATE_WINDOW_MS,
  limit: environment.NODE_ENV === 'test' ? 10000 : environment.CONTACT_RATE_LIMIT,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler(req, res) {
    res.setHeader('Retry-After', Math.ceil(environment.CONTACT_RATE_WINDOW_MS / 1000))
    res.status(429).json({
      success: false,
      message: 'Too many messages have been sent. Please wait before trying again.',
      errors: [{ field: 'request', message: 'Please retry later.' }],
    })
  },
})

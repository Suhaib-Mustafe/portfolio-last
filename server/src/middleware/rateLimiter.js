import { rateLimit } from 'express-rate-limit'

export function createRateLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    limit: options.limit || 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(req, res) {
      res.status(429).json({
        success: false,
        message: 'Too many requests',
        errors: [{ field: 'request', message: 'Please retry later' }],
      })
    },
  })
}

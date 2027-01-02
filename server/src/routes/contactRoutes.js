import { Router } from 'express'
import { submitContactMessage } from '../controllers/contactController.js'
import { validateBody } from '../middleware/validate.js'
import { contactSchema } from '../validators/contactValidator.js'
import { contactRateLimiter } from '../middleware/contactRateLimiter.js'
import { honeypotProtection } from '../middleware/spamProtection.js'

const router = Router()

router.post('/contact',
  (req, res, next) => {
    if (!req.is('application/json')) {
      return res.status(415).json({
        success: false,
        message: 'Content-Type must be application/json.',
      })
    }
    next()
  },
  contactRateLimiter,
  (req, res, next) => {
    const key = req.get('X-Idempotency-Key')
    if (key && typeof req.body === 'object' && req.body !== null && req.body.idempotencyKey === undefined) {
      req.body.idempotencyKey = key
    }
    next()
  },
  validateBody(contactSchema),
  honeypotProtection,
  submitContactMessage,
)

export default router

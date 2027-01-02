import { Router } from 'express'
import { z } from 'zod'
import { validateBody } from '../middleware/validate.js'
import { authRateLimiter } from '../middleware/authRateLimiter.js'
import { authenticateAdmin, requireCsrf } from '../middleware/authenticateAdmin.js'
import { login, logout, refresh, me, changePassword, logoutAll } from '../controllers/authController.js'

const router = Router()

router.post('/login',
  authRateLimiter,
  validateBody(z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1).max(256),
  }).strict()),
  login,
)
router.post('/logout', requireCsrf, logout)
router.post('/refresh', requireCsrf, refresh)
router.get('/me', authenticateAdmin, me)
router.patch('/change-password',
  authenticateAdmin,
  requireCsrf,
  validateBody(z.object({
    currentPassword: z.string().min(1).max(256),
    newPassword: z.string().min(12).max(256),
  }).strict()),
  changePassword,
)
router.post('/logout-all', authenticateAdmin, requireCsrf, logoutAll)

export default router

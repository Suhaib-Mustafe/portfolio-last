import { Router } from 'express'
import healthRoutes from './healthRoutes.js'
import contactRoutes from './contactRoutes.js'
import authRoutes from './authRoutes.js'
import adminRoutes from './adminRoutes.js'
import publicRoutes from './publicRoutes.js'
import uploadRoutes from './uploadRoutes.js'

const router = Router()

router.use(healthRoutes)
router.use(contactRoutes)
router.use('/auth', authRoutes)
router.use('/admin', adminRoutes)
router.use('/admin/upload', uploadRoutes)
router.use('/admin/media', uploadRoutes)
router.use('/public', publicRoutes)
router.use(publicRoutes)

export default router

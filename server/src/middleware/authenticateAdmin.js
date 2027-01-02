import Admin from '../models/Admin.js'
import { verifyAccessToken } from '../services/authService.js'

export async function authenticateAdmin(req, res, next) {
  try {
    const token = req.cookies?.access_token
    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }
    const payload = verifyAccessToken(token)
    const admin = await Admin.findById(payload.sub).select('+passwordHash')
    if (!admin || !admin.isActive) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }
    req.admin = admin
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' })
  }
}

export function requireOwner(req, res, next) {
  if (req.admin?.role !== 'owner') {
    res.status(403).json({ success: false, message: 'Forbidden.' })
    return
  }
  next()
}

export function requireCsrf(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next()
    return
  }
  const cookie = req.cookies?.csrf_token
  const header = req.get('X-CSRF-Token')
  if (!cookie || !header || cookie !== header) {
    res.status(403).json({ success: false, message: 'Security validation failed. Refresh and try again.' })
    return
  }
  next()
}

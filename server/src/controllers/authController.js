import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import Admin from '../models/Admin.js'
import Session from '../models/Session.js'
import ActivityLog from '../models/ActivityLog.js'
import {
  signAccessToken,
  createSession,
  hashToken,
  revokeSessions,
  validatePassword,
} from '../services/authService.js'
import { environment } from '../config/environment.js'

function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: environment.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  }
}

function csrfCookieOptions() {
  return {
    httpOnly: false,
    secure: environment.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  }
}

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('access_token', accessToken, cookieOptions(environment.ACCESS_TOKEN_MINUTES * 60 * 1000))
  res.cookie('refresh_token', refreshToken, cookieOptions(environment.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000))
  res.cookie('csrf_token', randomBytes(32).toString('hex'), csrfCookieOptions())
}

async function logActivity(adminId, action, outcome = 'success', details = null) {
  await ActivityLog.create({ adminId, action, outcome, details }).catch(() => {})
}

export async function login(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      res.status(503).json({ success: false, message: 'Authentication is temporarily unavailable.' })
      return
    }
    const { email, password } = req.validatedBody
    const admin = await Admin.findOne({ email }).select('+passwordHash')
    if (!admin || !admin.isActive || !(await admin.verifyPassword(password))) {
      await logActivity(admin?._id || null, 'login', 'failure', 'Invalid credentials')
      res.status(401).json({ success: false, message: 'Invalid email or password.' })
      return
    }
    const accessToken = signAccessToken(admin)
    const refreshToken = await createSession(admin, req)
    admin.lastLogin = new Date()
    await admin.save()
    setAuthCookies(res, accessToken, refreshToken)
    await logActivity(admin._id, 'login', 'success')
    res.json({
      success: true,
      message: 'Signed in successfully.',
      data: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    })
  } catch (error) {
    next(error)
  }
}

export async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies?.refresh_token
    if (!refreshToken) {
      res.status(401).json({ success: false, message: 'Session expired.' })
      return
    }
    const existing = await Session.findOne({
      refreshTokenHash: hashToken(refreshToken),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    })
    if (!existing) {
      res.status(401).json({ success: false, message: 'Session expired.' })
      return
    }
    existing.revokedAt = new Date()
    existing.revokedReason = 'rotated'
    await existing.save()
    const admin = await Admin.findById(existing.adminId)
    if (!admin || !admin.isActive) {
      res.status(401).json({ success: false, message: 'Session expired.' })
      return
    }
    const accessToken = signAccessToken(admin)
    const nextRefresh = await createSession(admin, req)
    setAuthCookies(res, accessToken, nextRefresh)
    res.json({ success: true, message: 'Session refreshed.' })
  } catch (error) {
    next(error)
  }
}

export function me(req, res) {
  res.json({
    success: true,
    data: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLogin: req.admin.lastLogin,
    },
  })
}

export async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.refresh_token
    if (refreshToken) {
      await Session.updateOne(
        { refreshTokenHash: hashToken(refreshToken) },
        { $set: { revokedAt: new Date(), revokedReason: 'logout' } },
      )
    }
    res.clearCookie('access_token', { path: '/' })
    res.clearCookie('refresh_token', { path: '/' })
    res.clearCookie('csrf_token', { path: '/' })
    res.json({ success: true, message: 'Signed out.' })
  } catch (error) {
    next(error)
  }
}

export async function logoutAll(req, res, next) {
  try {
    await revokeSessions(req.admin._id, 'logout-all')
    await logActivity(req.admin._id, 'logout_all')
    res.clearCookie('access_token', { path: '/' })
    res.clearCookie('refresh_token', { path: '/' })
    res.clearCookie('csrf_token', { path: '/' })
    res.json({ success: true, message: 'Signed out of all sessions.' })
  } catch (error) {
    next(error)
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.validatedBody
    if (!validatePassword(newPassword)) {
      res.status(422).json({
        success: false,
        message: 'Password does not meet the required strength.',
        errors: [{ field: 'newPassword', message: 'Use 12 characters with uppercase, lowercase, number, and symbol.' }],
      })
      return
    }
    const admin = await Admin.findById(req.admin._id).select('+passwordHash')
    if (!(await admin.verifyPassword(currentPassword))) {
      res.status(401).json({ success: false, message: 'Current password is incorrect.' })
      return
    }
    await admin.setPassword(newPassword, environment.BCRYPT_WORK_FACTOR)
    await admin.save()
    await revokeSessions(admin._id, 'password-change')
    await logActivity(admin._id, 'password_change')
    res.clearCookie('access_token', { path: '/' })
    res.clearCookie('refresh_token', { path: '/' })
    res.clearCookie('csrf_token', { path: '/' })
    res.json({ success: true, message: 'Password changed. Sign in again.' })
  } catch (error) {
    next(error)
  }
}

import { createHash, randomBytes, randomUUID } from 'node:crypto'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Session from '../models/Session.js'
import { environment } from '../config/environment.js'

const fallbackAccessSecret = randomBytes(48).toString('hex')
const fallbackRefreshSecret = randomBytes(48).toString('hex')

export function getAccessSecret() {
  return environment.JWT_ACCESS_SECRET || fallbackAccessSecret
}

export function getRefreshSecret() {
  return environment.JWT_REFRESH_SECRET || fallbackRefreshSecret
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

export function hashIp(ip = '') {
  if (!ip) return null
  return createHash('sha256').update(ip).digest('hex')
}

export function signAccessToken(admin) {
  return jwt.sign(
    { sub: String(admin._id), role: admin.role, email: admin.email },
    getAccessSecret(),
    {
      issuer: environment.JWT_ISSUER,
      audience: environment.JWT_AUDIENCE,
      expiresIn: `${environment.ACCESS_TOKEN_MINUTES}m`,
    },
  )
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getAccessSecret(), {
    issuer: environment.JWT_ISSUER,
    audience: environment.JWT_AUDIENCE,
  })
}

export function createRefreshToken() {
  return `${randomUUID()}.${randomBytes(48).toString('hex')}`
}

export async function createSession(admin, req) {
  const refreshToken = createRefreshToken()
  await Session.create({
    adminId: admin._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + environment.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000),
    userAgent: String(req.get('user-agent') || '').slice(0, 500) || null,
    ipAddressHash: hashIp(req.ip),
  })
  return refreshToken
}

export async function revokeSessions(adminId, reason = 'revoked') {
  await Session.updateMany(
    { adminId, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: reason } },
  )
}

export function validatePassword(password) {
  return typeof password === 'string'
    && password.length >= 12
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password)
}

export async function hashPassword(password) {
  return bcrypt.hash(password, environment.BCRYPT_WORK_FACTOR)
}

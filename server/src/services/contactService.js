import mongoose from 'mongoose'
import Message from '../models/Message.js'
import { normalizeFingerprint } from '../middleware/spamProtection.js'
import { processNotification } from './emailService.js'
import { environment } from '../config/environment.js'

export class DuplicateSubmissionError extends Error {
  constructor() {
    super('This message appears to have already been submitted.')
    this.statusCode = 409
  }
}

export async function submitContact(validated, options = {}) {
  if (mongoose.connection.readyState !== 1) {
    const error = new Error('Database temporarily unavailable')
    error.statusCode = 503
    throw error
  }

  const fingerprint = normalizeFingerprint(validated)
  const duplicateExpiresAt = new Date(Date.now() + 10 * 60 * 1000)

  if (validated.idempotencyKey) {
    const existing = await Message.findOne({ idempotencyKey: validated.idempotencyKey }).lean()
    if (existing) return { record: existing, duplicate: true }
  }

  const duplicate = await Message.findOne({
    fingerprint,
    duplicateExpiresAt: { $gt: new Date() },
  }).lean()
  if (duplicate) throw new DuplicateSubmissionError()

  const notificationStatus = environment.EMAIL_NOTIFICATIONS_ENABLED === 'true' ? 'pending' : 'disabled'
  const record = await Message.create({
    name: validated.name,
    email: validated.email,
    inquiryType: validated.inquiryType,
    message: validated.message,
    fingerprint,
    duplicateExpiresAt,
    idempotencyKey: validated.idempotencyKey || null,
    notificationStatus,
    notificationAttempts: 0,
    nextRetryAt: notificationStatus === 'pending' ? new Date() : null,
  })

  if (notificationStatus === 'pending') {
    processNotification(record._id, options.emailTransport).catch(() => {})
  }
  return { record, duplicate: false }
}

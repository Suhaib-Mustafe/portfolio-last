import { createHash } from 'node:crypto'

export function normalizeFingerprint({ name, email, inquiryType, message }) {
  const normalized = [name, email, inquiryType, message]
    .map((value) => value.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' '))
    .join('|')
  return createHash('sha256').update(normalized).digest('hex')
}

export function honeypotProtection(req, res, next) {
  if (req.validatedBody?.website) {
    return res.status(200).json({
      success: true,
      message: 'Thank you! Your message has been received.',
    })
  }
  next()
}

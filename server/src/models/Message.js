import mongoose from 'mongoose'

const inquiryTypes = [
  'Project Inquiry',
  'Web Development',
  'AI Automation',
  'Freelance Opportunity',
  'Employment Opportunity',
  'Collaboration',
  'General Question',
]

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i },
  inquiryType: { type: String, required: true, enum: inquiryTypes },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  status: { type: String, enum: ['new', 'read', 'replied', 'archived'], default: 'new' },
  isRead: { type: Boolean, default: false },
  isStarred: { type: Boolean, default: false },
  repliedAt: { type: Date, default: null },
  notificationStatus: { type: String, enum: ['pending', 'processing', 'sent', 'failed', 'disabled'], default: 'pending', index: true },
  notificationAttempts: { type: Number, default: 0, min: 0 },
  notificationSentAt: { type: Date, default: null },
  nextRetryAt: { type: Date, default: null, index: true },
  lastNotificationError: { type: String, default: null, maxlength: 500 },
  fingerprint: { type: String, default: null, index: true },
  duplicateExpiresAt: { type: Date, default: null },
  idempotencyKey: { type: String, default: null, maxlength: 128 },
  autoReplySentAt: { type: Date, default: null },
  replyDeliveryId: { type: String, maxlength: 128, default: null },
  replyAttempts: { type: Number, default: 0, min: 0 },
  replySentAt: { type: Date, default: null },
  replyError: { type: String, maxlength: 500, default: null },
}, { timestamps: true })

messageSchema.index({ status: 1, createdAt: -1 })
messageSchema.index({ isRead: 1, createdAt: -1 })
messageSchema.index({ fingerprint: 1, duplicateExpiresAt: 1 })
messageSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true })

export { inquiryTypes }
export default mongoose.models.Message || mongoose.model('Message', messageSchema)

import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
  refreshTokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date, default: null },
  revokedReason: { type: String, trim: true, maxlength: 160, default: null },
  userAgent: { type: String, trim: true, maxlength: 500, default: null },
  ipAddressHash: { type: String, maxlength: 64, default: null },
}, { timestamps: true })

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.models.Session || mongoose.model('Session', sessionSchema)

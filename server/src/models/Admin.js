import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['owner'], default: 'owner' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: null },
  passwordChangedAt: { type: Date, default: null },
}, { timestamps: true })

adminSchema.methods.verifyPassword = function verifyPassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}

adminSchema.methods.setPassword = async function setPassword(password, workFactor = 12) {
  this.passwordHash = await bcrypt.hash(password, workFactor)
  this.passwordChangedAt = new Date()
}

export default mongoose.models.Admin || mongoose.model('Admin', adminSchema)

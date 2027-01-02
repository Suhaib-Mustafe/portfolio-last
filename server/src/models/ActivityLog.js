import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null, index: true },
  action: { type: String, required: true, trim: true, maxlength: 100, index: true },
  resourceType: { type: String, trim: true, maxlength: 100, default: null },
  resourceId: { type: String, trim: true, maxlength: 100, default: null },
  outcome: { type: String, enum: ['success', 'failure'], default: 'success' },
  details: { type: String, trim: true, maxlength: 500, default: null },
}, { timestamps: true })

activitySchema.index({ createdAt: -1 })

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', activitySchema)

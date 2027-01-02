import mongoose from 'mongoose'

const analyticsSchema = new mongoose.Schema({
  eventType: { type: String, required: true, enum: ['page_view', 'project_view', 'contact_success', 'cv_download', 'github_click', 'linkedin_click'] },
  path: { type: String, trim: true, maxlength: 500, default: null },
  resourceId: { type: String, trim: true, maxlength: 100, default: null },
  sessionHash: { type: String, trim: true, maxlength: 64, default: null },
  occurredAt: { type: Date, default: Date.now, index: true },
}, { timestamps: false })

analyticsSchema.index({ eventType: 1, occurredAt: -1 })

export default mongoose.models.Analytics || mongoose.model('Analytics', analyticsSchema)

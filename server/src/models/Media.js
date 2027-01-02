import mongoose from 'mongoose'

const mediaSchema = new mongoose.Schema({
  provider: { type: String, enum: ['local', 'supabase'], required: true },
  bucket: { type: String, trim: true, maxlength: 160, default: null },
  path: { type: String, trim: true, maxlength: 2048, required: true },
  originalName: { type: String, trim: true, maxlength: 255, required: true },
  contentType: { type: String, trim: true, maxlength: 100, required: true },
  size: { type: Number, required: true, min: 0 },
  visibility: { type: String, enum: ['public', 'private'], required: true },
  purpose: { type: String, enum: ['profile', 'project', 'service', 'resume', 'certificate', 'media'], required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, default: null },
}, { timestamps: true })

mediaSchema.index({ provider: 1, bucket: 1, path: 1 }, { unique: true })
mediaSchema.index({ purpose: 1, ownerId: 1 })

export default mongoose.models.Media || mongoose.model('Media', mediaSchema)

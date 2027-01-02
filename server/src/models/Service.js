import mongoose from 'mongoose'

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 160, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  detailedDescription: { type: String, trim: true, maxlength: 5000, default: null },
  features: [{ type: String, trim: true, maxlength: 500 }],
  contactCta: { type: String, trim: true, maxlength: 160, default: null },
  icon: { type: String, trim: true, maxlength: 2048 },
  visualType: { type: String, trim: true, maxlength: 80, default: 'none' },
  displayOrder: { type: Number, default: 0, min: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: false })

serviceSchema.index({ published: 1, displayOrder: 1 })

export default mongoose.models.Service || mongoose.model('Service', serviceSchema)

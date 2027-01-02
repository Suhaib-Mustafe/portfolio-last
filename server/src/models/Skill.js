import mongoose from 'mongoose'

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, enum: ['Frontend', 'Backend', 'Database', 'Development tools', 'AI and Automation', 'AI Automation', 'Tools and Deployment'] },
  proficiencyLevel: { type: String, trim: true, maxlength: 80, default: null },
  icon: { type: String, trim: true, maxlength: 2048 },
  description: { type: String, trim: true, maxlength: 1000 },
  displayOrder: { type: Number, default: 0, min: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: false })

skillSchema.index({ published: 1, category: 1, displayOrder: 1 })

export default mongoose.models.Skill || mongoose.model('Skill', skillSchema)

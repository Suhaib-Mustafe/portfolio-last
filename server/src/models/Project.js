import mongoose from 'mongoose'

const urlValidator = { validator: (value) => !value || /^https?:\/\//i.test(value), message: 'Must be a valid HTTP(S) URL' }

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 160, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  category: { type: String, required: true, trim: true, maxlength: 160 },
  shortDescription: { type: String, trim: true, maxlength: 500 },
  description: { type: String, trim: true, maxlength: 5000 },
  problem: { type: String, trim: true, maxlength: 5000 },
  solution: { type: String, trim: true, maxlength: 5000 },
  challenges: [{ type: String, trim: true, maxlength: 1000 }],
  results: [{ type: String, trim: true, maxlength: 1000 }],
  role: { type: String, trim: true, maxlength: 160 },
  contributions: [{ type: String, trim: true, maxlength: 500 }],
  features: [{ type: String, trim: true, maxlength: 500 }],
  technologies: [{ type: String, trim: true, maxlength: 100 }],
  screenshots: [{ type: String, trim: true, maxlength: 2048, validate: urlValidator }],
  coverImage: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  githubUrl: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  liveUrl: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  projectStatus: { type: String, trim: true, enum: ['Published', 'In Development', 'Archived'], default: 'In Development' },
  featured: { type: Boolean, default: false },
  visualType: { type: String, trim: true, enum: ['phone', 'printer', 'network', 'none'], default: 'none' },
  displayOrder: { type: Number, default: 0, min: 0 },
  published: { type: Boolean, default: false },
}, { timestamps: true })

projectSchema.index({ published: 1, displayOrder: 1 })
projectSchema.index({ category: 1 })

export default mongoose.models.Project || mongoose.model('Project', projectSchema)

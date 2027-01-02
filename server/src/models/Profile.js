import mongoose from 'mongoose'

const urlValidator = { validator: (value) => !value || /^https?:\/\//i.test(value), message: 'Must be a valid HTTP(S) URL' }

const profileSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  displayName: { type: String, trim: true, maxlength: 80 },
  professionalTitle: { type: String, trim: true, maxlength: 160 },
  biography: { type: String, trim: true, maxlength: 5000 },
  detailedBiography: { type: String, trim: true, maxlength: 10000 },
  availabilityStatus: { type: String, trim: true, maxlength: 160, default: null },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i },
  phone: { type: String, trim: true, maxlength: 40 },
  location: { type: String, trim: true, maxlength: 160 },
  profileImage: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  cvFile: { type: String, trim: true, maxlength: 2048 },
  cvFileName: { type: String, trim: true, maxlength: 255, default: 'Suhaib-Mustafe-CV.pdf' },
  cvUpdatedAt: { type: Date, default: null },
  cvStorage: {
    provider: { type: String, enum: ['local', 'supabase'], default: null },
    bucket: { type: String, trim: true, maxlength: 160, default: null },
    path: { type: String, trim: true, maxlength: 2048, default: null },
    contentType: { type: String, trim: true, maxlength: 100, default: null },
    size: { type: Number, default: null, min: 0 },
  },
  githubUrl: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  linkedinUrl: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  whatsappUrl: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  languages: [{ type: String, trim: true, maxlength: 80 }],
}, { timestamps: { createdAt: false, updatedAt: 'updatedAt' } })

profileSchema.pre('save', async function () {
  if (!this.isNew) return
  if (await mongoose.model('Profile').exists({})) {
    throw new mongoose.Error.ValidationError()
  }
})

export default mongoose.models.Profile || mongoose.model('Profile', profileSchema)

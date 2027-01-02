import mongoose from 'mongoose'

const urlValidator = { validator: (value) => !value || /^https?:\/\//i.test(value), message: 'Must be a valid HTTP(S) URL' }

const certificateSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  issuer: { type: String, required: true, trim: true, maxlength: 160 },
  issueDate: { type: Date },
  credentialId: { type: String, trim: true, maxlength: 160 },
  verificationUrl: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  certificateImage: { type: String, trim: true, maxlength: 2048, validate: urlValidator },
  certificatePdf: { type: String, trim: true, maxlength: 2048 },
  certificateStorage: {
    provider: { type: String, enum: ['local', 'supabase'], default: null },
    bucket: { type: String, trim: true, maxlength: 160, default: null },
    path: { type: String, trim: true, maxlength: 2048, default: null },
    contentType: { type: String, trim: true, maxlength: 100, default: null },
    size: { type: Number, default: null, min: 0 },
  },
  expirationDate: { type: Date, default: null },
  status: { type: String, required: true, enum: ['confirmed', 'unconfirmed'], default: 'unconfirmed' },
  published: {
    type: Boolean,
    default: false,
    validate: {
      validator: function (value) {
        return !value || this.status !== 'unconfirmed'
      },
      message: 'Unconfirmed credentials must remain unpublished',
    },
  },
  displayOrder: { type: Number, default: 0, min: 0 },
}, { timestamps: false })

certificateSchema.index({ published: 1, displayOrder: 1 })

export default mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema)

import mongoose from 'mongoose'

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true, trim: true, maxlength: 160 },
  qualification: { type: String, required: true, trim: true, maxlength: 160 },
  degreeOrDiploma: { type: String, trim: true, maxlength: 160, default: null },
  description: { type: String, trim: true, maxlength: 3000 },
  startDate: { type: Date, required: true },
  endDate: {
    type: Date,
    validate: {
      validator: function (value) {
        return !value || !this.startDate || value >= this.startDate
      },
      message: 'End date must be on or after start date',
    },
  },
  status: { type: String, required: true, enum: ['past', 'current', 'planned'], default: 'past' },
  displayOrder: { type: Number, default: 0, min: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: false })

educationSchema.index({ published: 1, displayOrder: 1 })

export default mongoose.models.Education || mongoose.model('Education', educationSchema)

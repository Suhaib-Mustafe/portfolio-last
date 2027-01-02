import mongoose from 'mongoose'

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 160 },
  position: { type: String, required: true, trim: true, maxlength: 160 },
  employmentType: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 3000 },
  responsibilities: [{ type: String, trim: true, maxlength: 1000 }],
  achievements: [{ type: String, trim: true, maxlength: 1000 }],
  technologies: [{ type: String, trim: true, maxlength: 100 }],
  startDate: { type: Date, required: true },
  endDate: {
    type: Date,
    validate: {
      validator: function (value) {
        if (!value) return true
        if (this.current) return false
        return !this.startDate || value >= this.startDate
      },
      message: 'End date must be valid and current experience cannot have an end date',
    },
  },
  current: { type: Boolean, default: false },
  location: { type: String, trim: true, maxlength: 160 },
  published: { type: Boolean, default: true },
}, { timestamps: false })

export default mongoose.models.Experience || mongoose.model('Experience', experienceSchema)

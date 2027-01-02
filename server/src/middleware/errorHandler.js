import mongoose from 'mongoose'
import { environment } from '../config/environment.js'

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error)
    return
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    res.status(400).json({ success: false, message: 'Invalid JSON' })
    return
  }
  if (error?.type === 'entity.too.large' || error?.status === 413) {
    res.status(413).json({
      success: false,
      message: 'The submitted message is too large.',
    })
    return
  }

  if (error.message === 'Origin is not allowed by CORS') {
    res.status(403).json({ success: false, message: 'Origin is not allowed' })
    return
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const errors = Object.entries(error.errors).map(([field, detail]) => ({
      field,
      message: detail.message,
    }))
    res.status(422).json({ success: false, message: 'Validation failed', errors })
    return
  }

  if (error?.code === 11000) {
    res.status(409).json({ success: false, message: 'Duplicate record' })
    return
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({ success: false, message: 'Invalid identifier' })
    return
  }

  const statusCode = error.statusCode || error.status || 500
  const message = statusCode >= 500 ? 'Internal server error' : error.message
  if (environment.NODE_ENV !== 'production') {
    console.error(`[${req.requestId || 'unknown'}]`, error)
  }
  res.status(statusCode).json({ success: false, message })
}

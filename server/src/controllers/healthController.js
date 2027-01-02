import mongoose from 'mongoose'
import { successResponse, errorResponse } from '../utils/apiResponse.js'

export function getHealth(req, res) {
  successResponse(res, 200, 'Portfolio API is running', {
    status: 'ok',
    timestamp: new Date().toISOString(),
  })
}

export function getReady(req, res) {
  if (mongoose.connection.readyState === 1) {
    successResponse(res, 200, 'Portfolio API is ready', {
      status: 'ready',
      timestamp: new Date().toISOString(),
    })
    return
  }

  errorResponse(res, 503, 'Portfolio API is not ready')
}

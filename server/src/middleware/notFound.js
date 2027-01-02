import { errorResponse } from '../utils/apiResponse.js'

export function notFound(req, res) {
  errorResponse(res, 404, 'Route not found')
}

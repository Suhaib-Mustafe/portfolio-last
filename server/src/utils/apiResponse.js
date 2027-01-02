export function successResponse(res, statusCode, message, data = {}) {
  return res.status(statusCode).json({ success: true, message, data })
}

export function errorResponse(res, statusCode, message, errors) {
  const payload = { success: false, message }
  if (errors) payload.errors = errors
  return res.status(statusCode).json(payload)
}

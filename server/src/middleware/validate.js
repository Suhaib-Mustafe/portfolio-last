export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      req.validationErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }))
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: req.validationErrors,
      })
    }
    req.validatedBody = result.data
    next()
  }
}

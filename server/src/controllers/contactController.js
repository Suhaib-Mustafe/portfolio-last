import { submitContact } from '../services/contactService.js'

export async function submitContactMessage(req, res, next) {
  try {
    const result = await submitContact(req.validatedBody)
    res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: 'Thank you! Your message has been received.',
    })
  } catch (error) {
    next(error)
  }
}

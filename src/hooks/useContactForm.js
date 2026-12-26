import { useRef, useState } from 'react'
import { validateContact } from '../utils/contactValidation'
import { isApiConfigured, submitContact } from '../services/contactService'
import { createEmailDraft } from '../utils/contactHelpers'

const initialValues = { name: '', email: '', inquiryType: '', message: '' }

export function useContactForm() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')
  const submitting = useRef(false)

  const update = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (submitting.current) return
    const result = validateContact(values)
    setErrors(result.errors)
    const firstError = Object.keys(result.errors)[0]
    if (firstError) {
      setStatus('validation')
      setFeedback('Please correct the highlighted fields.')
      document.getElementById(`contact-${firstError}`)?.focus()
      return
    }

    setStatus('idle')
    setFeedback('')
    if (isApiConfigured()) {
      submitting.current = true
      setStatus('loading')
      try {
        await submitContact(result.values)
        setStatus('success')
        setFeedback('Your message was accepted.')
      } catch (error) {
        setStatus('error')
        setFeedback(error.status === 429 ? 'Too many requests. Please wait before trying again.' : error.message || 'Unable to send your message. Please try again.')
      } finally {
        submitting.current = false
      }
    } else {
      window.location.href = createEmailDraft(result.values)
      setStatus('idle')
      setFeedback('Your email draft is ready. Continue in your email application to send.')
    }
  }

  return { values, errors, status, feedback, update, submit }
}

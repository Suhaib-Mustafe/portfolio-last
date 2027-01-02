import { useState } from 'react'
import { validateContact } from '../utils/contactValidation'
import { submitContact } from '../services/contactService'
import { trackPublicEvent } from '../services/analyticsService'

const initialValues = { name: '', email: '', inquiryType: '', message: '', website: '' }
const DRAFT_KEY = 'suhaib-contact-draft'

function readDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
    if (!saved || typeof saved !== 'object') return initialValues
    return { ...initialValues, ...saved }
  } catch {
    return initialValues
  }
}

export function useContactForm() {
  const [values, setValues] = useState(readDraft)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')

  const update = (event) => {
    const { name, value } = event.target
    setValues((current) => {
      const next = { ...current, [name]: value }
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(next)) } catch {}
      return next
    })
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const result = validateContact(values)
    setErrors(result.errors)
    const firstError = Object.keys(result.errors)[0]
    if (firstError) {
      setStatus('validation')
      setFeedback('Please correct the highlighted fields.')
      document.getElementById(`contact-${firstError}`)?.focus()
      return
    }

    setStatus('sending')
    setFeedback('')
    try {
      await submitContact(result.values)
      trackPublicEvent('contact_success', { path: window.location.pathname })
      setStatus('received')
      setFeedback('Thank you! Your message has been received.')
      setValues(initialValues)
      setErrors({})
      try { localStorage.removeItem(DRAFT_KEY) } catch {}
    } catch (error) {
      if (error.status === 422) setStatus('validation')
      else if (error.status === 429) setStatus('rate-limited')
      else if (/timeout/i.test(error.message)) setStatus('network')
      else setStatus('error')
      setFeedback(error.data?.message || error.message || 'Unable to receive your message right now. Please try again later.')
      if (error.data?.errors) {
        setErrors(Object.fromEntries(error.data.errors.map((item) => [item.field, item.message])))
      }
    }
  }

  return { values, errors, status, feedback, update, submit }
}

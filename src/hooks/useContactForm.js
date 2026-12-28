import { useState } from 'react'
import { validateContact } from '../utils/contactValidation'
import { createEmailDraft } from '../utils/contactHelpers'

const initialValues = { name: '', email: '', inquiryType: '', message: '' }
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

    setStatus('idle')
    setFeedback('')
    window.location.href = createEmailDraft(result.values)
    setStatus('idle')
    setFeedback('Your email draft is ready. Continue in your email application to send.')
  }

  return { values, errors, status, feedback, update, submit }
}

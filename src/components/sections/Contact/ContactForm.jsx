import { Send } from 'lucide-react'
import { useState } from 'react'
import { inquiryTypes, validateContact } from '../../../utils/contactValidation'
import { copyText, createEmailDraft } from '../../../utils/contactHelpers'
import { useContactForm } from '../../../hooks/useContactForm'

export default function ContactForm() {
  const { values, errors, status, feedback, update, submit } = useContactForm()
  const [copyFeedback, setCopyFeedback] = useState('')

  const copyMessage = async () => {
    const validation = validateContact(values)
    if (Object.keys(validation.errors).length) {
      setCopyFeedback('Complete all fields before copying the message.')
      return
    }
    try {
      await copyText(`${values.name}\n${values.email}\n${values.inquiryType}\n\n${values.message}`)
      setCopyFeedback('Your message has been copied.')
    } catch {
      setCopyFeedback('Copy unavailable. Please select the message text manually.')
    }
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" value={values.website} onChange={update} tabIndex={-1} autoComplete="off" />
      </div>
      {Object.keys(errors).length > 0 && (
        <div className="form-error-summary" role="alert">Please correct the highlighted fields.</div>
      )}
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="contact-name">Full Name</label>
          <input id="contact-name" name="name" value={values.name} onChange={update} maxLength={100} placeholder="Your full name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
          {errors.name && <span className="field-error" id="name-error">{errors.name}</span>}
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email Address</label>
          <input id="contact-email" name="email" type="email" value={values.email} onChange={update} maxLength={254} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
          {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="contact-inquiry">Inquiry Type</label>
        <select id="contact-inquiry" name="inquiryType" value={values.inquiryType} onChange={update} aria-invalid={Boolean(errors.inquiryType)} aria-describedby={errors.inquiryType ? 'inquiry-error' : undefined}>
          <option value="">Select an inquiry type</option>
          {inquiryTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
        {errors.inquiryType && <span className="field-error" id="inquiry-error">{errors.inquiryType}</span>}
      </div>
      <div className="form-field">
        <div className="message-label"><label htmlFor="contact-message">Message</label><span>{values.message.length} / 3000</span></div>
        <textarea id="contact-message" name="message" value={values.message} onChange={update} maxLength={3000} minLength={10} placeholder="Tell me about your project or idea..." aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} />
        {errors.message && <span className="field-error" id="message-error">{errors.message}</span>}
      </div>
      <div className="form-actions">
        <button type="submit" className="prepare-button" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending...' : 'Send Message'} <Send size={17} />
        </button>
        <button type="button" className="copy-message" onClick={copyMessage}>Copy Message</button>
      </div>
      {feedback && <p className={status === 'error' ? 'form-feedback error' : 'form-feedback'} role="status">{feedback}</p>}
      {['error', 'network', 'rate-limited', 'validation'].includes(status) && values.name && values.email && values.inquiryType && values.message.length >= 10 && (
        <a className="form-feedback" href={createEmailDraft({ name: values.name.trim(), email: values.email.trim(), inquiryType: values.inquiryType, message: values.message.trim() })}>Open email draft instead</a>
      )}
      {copyFeedback && <p className="form-feedback" role="status">{copyFeedback}</p>}
      {values.name && values.email && values.inquiryType && values.message.length >= 10 && (
        <a className="sr-only" href={createEmailDraft({ name: values.name.trim(), email: values.email.trim(), inquiryType: values.inquiryType, message: values.message.trim() })} aria-label="Prepared email draft">Email draft</a>
      )}
    </form>
  )
}

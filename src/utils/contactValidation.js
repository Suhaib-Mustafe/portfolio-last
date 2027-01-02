export const inquiryTypes = [
  'Project Inquiry',
  'Web Development',
  'AI Automation',
  'Freelance Opportunity',
  'Employment Opportunity',
  'Collaboration',
  'General Question',
]

export function validateContact(values) {
  const errors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const message = values.message.trim()

  if (!name) errors.name = 'Please enter your full name.'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.'
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer.'

  if (!email) errors.email = 'Please enter your email address.'
  else if (email.length > 254) errors.email = 'Email must be 254 characters or fewer.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email)) errors.email = 'Enter a valid email address.'

  if (!inquiryTypes.includes(values.inquiryType)) errors.inquiryType = 'Please select an inquiry type.'

  if (!message) errors.message = 'Please enter a message.'
  else if (message.length < 10) errors.message = 'Message must be at least 10 characters.'
  else if (message.length > 3000) errors.message = 'Message must be 3000 characters or fewer.'

  return { errors, values: { name, email, inquiryType: values.inquiryType, message } }
}

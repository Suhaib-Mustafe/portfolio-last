export function createEmailDraft(values) {
  const subject = `${values.inquiryType} - Portfolio Contact`
  const body = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Inquiry: ${values.inquiryType}`,
    '',
    values.message,
  ].join('\n')
  return `mailto:suhaybmustafe548@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('Clipboard unavailable')
}

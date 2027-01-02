export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export function formatSubmissionDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Mogadishu',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).formatToParts(date)
  const get = (type) => parts.find((part) => part.type === type)?.value || ''
  return `${get('month')} ${get('day')}, ${get('year')}`
}

export function formatSubmissionTime(date = new Date()) {
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Mogadishu',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
  return `${time} EAT`
}

export function createContactNotification(record) {
  const name = escapeHtml(record.name)
  const email = escapeHtml(record.email)
  const inquiryType = escapeHtml(record.inquiryType)
  const message = escapeHtml(record.message).replace(/\r?\n/g, '<br>')
  const date = formatSubmissionDate(record.createdAt)
  const time = formatSubmissionTime(record.createdAt)
  const reference = escapeHtml(record.id)
  const mailto = `mailto:${encodeURIComponent(record.email)}?subject=${encodeURIComponent(`Re: ${record.inquiryType} — Suhaib.tech`)}`
  const subject = `New Portfolio Inquiry — ${record.inquiryType}`
  const html = `<!doctype html><html><body style="margin:0;background:#f4f7f6;font-family:Arial,sans-serif;color:#082536"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden"><tr><td style="background:#082536;padding:28px 32px;color:#fff"><div style="color:#72E1C1;font-weight:bold;font-size:20px">SUHAIB.TECH</div><div style="margin-top:8px;font-size:15px">New message received</div></td></tr><tr><td style="padding:32px"><h1 style="margin:0 0 24px;font-size:22px">NEW PORTFOLIO INQUIRY</h1><p><strong>Name:</strong><br>${name}</p><p><strong>Email:</strong><br>${email}</p><p><strong>Inquiry:</strong><br>${inquiryType}</p><p><strong>Message:</strong><br>${message}</p><p><strong>Received:</strong> ${escapeHtml(date)}<br><strong>Time:</strong> ${escapeHtml(time)}<br><strong>Reference ID:</strong> ${reference}</p><table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px"><tr><td style="background:#72E1C1;border-radius:6px"><a href="${mailto}" style="display:inline-block;padding:12px 18px;color:#082536;text-decoration:none;font-weight:bold">Reply to Sender</a></td></tr></table></td></tr><tr><td style="padding:16px 32px;background:#082536;color:#fff;font-size:12px">This message was submitted through Suhaib.tech Portfolio.</td></tr></table></td></tr></table></body></html>`
  const text = `SUHAIB.TECH\n\nNEW PORTFOLIO INQUIRY\n\nName:\n${record.name}\n\nEmail:\n${record.email}\n\nInquiry:\n${record.inquiryType}\n\nMessage:\n${record.message}\n\nReceived: ${date}\nTime: ${time}\nReference ID: ${record.id}\n\nReply to Sender: ${mailto}\n\nThis message was submitted through Suhaib.tech Portfolio.`
  return { subject, html, text }
}

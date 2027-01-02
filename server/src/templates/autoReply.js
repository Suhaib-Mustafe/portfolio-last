import { escapeHtml } from './contactNotification.js'

export function createAutoReply(record) {
  const name = escapeHtml(record.name)
  return {
    subject: 'Thank you for contacting Suhaib Mustafe',
    text: `Hi ${record.name},\n\nThank you for reaching out through my portfolio.\n\nI have received your message and will review it as soon as possible.\n\nBest regards,\nSuhaib Mustafe\nSoftware Developer & AI Automation\nSuhaib.tech`,
    html: `<!doctype html><html><body style="margin:0;font-family:Arial,sans-serif;color:#082536"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f7f6;padding:24px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px"><tr><td style="background:#082536;padding:24px 32px;color:#72E1C1;font-weight:bold;font-size:20px">SUHAIB.TECH</td></tr><tr><td style="padding:32px"><p>Hi ${name},</p><p>Thank you for reaching out through my portfolio.</p><p>I have received your message and will review it as soon as possible.</p><p>Best regards,<br><strong>Suhaib Mustafe</strong><br>Software Developer &amp; AI Automation<br>Suhaib.tech</p></td></tr></table></td></tr></table></body></html>`,
  }
}

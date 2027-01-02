import nodemailer from 'nodemailer'
import { environment } from './environment.js'

export function createEmailTransport(options = {}) {
  if (options.transport) return options.transport
  return nodemailer.createTransport({
    host: environment.SMTP_HOST,
    port: environment.SMTP_PORT,
    secure: environment.SMTP_SECURE === 'true',
    auth: environment.SMTP_USER ? {
      user: environment.SMTP_USER,
      pass: environment.SMTP_PASS,
    } : undefined,
    tls: { rejectUnauthorized: true },
  })
}

export function getEmailSender() {
  return environment.EMAIL_FROM || environment.SMTP_USER
}

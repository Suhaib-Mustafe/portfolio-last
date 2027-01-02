import 'dotenv/config'
import { createEmailTransport } from '../src/config/email.js'

async function main() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('NOT CONFIGURED: SMTP credentials are incomplete.')
    process.exitCode = 1
    return
  }
  try {
    const transport = createEmailTransport()
    await transport.verify()
    console.log('PASS SMTP verification succeeded.')
  } catch {
    console.error('FAILED SMTP verification.')
    process.exitCode = 1
  }
}

main()

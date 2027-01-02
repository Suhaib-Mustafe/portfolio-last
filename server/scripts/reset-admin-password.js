import readline from 'node:readline'
import 'dotenv/config'
import Admin from '../src/models/Admin.js'
import { connectDatabase, disconnectDatabase } from '../src/config/database.js'
import { environment } from '../src/config/environment.js'
import { validatePassword } from '../src/services/authService.js'
import Session from '../src/models/Session.js'

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const ask = (prompt) => new Promise((resolve) => rl.question(prompt, resolve))

async function main() {
  const email = (await ask('Administrator email: ')).trim().toLowerCase()
  const password = await ask('New password: ')
  const confirmation = await ask('Confirm new password: ')
  rl.close()
  if (password !== confirmation) throw new Error('Passwords do not match.')
  if (!validatePassword(password)) throw new Error('Password does not meet strength requirements.')
  await connectDatabase(environment.MONGODB_URI)
  const admin = await Admin.findOne({ email }).select('+passwordHash')
  if (!admin) throw new Error('Administrator not found.')
  await admin.setPassword(password, environment.BCRYPT_WORK_FACTOR)
  await admin.save()
  await Session.updateMany({ adminId: admin._id, revokedAt: null }, {
    $set: { revokedAt: new Date(), revokedReason: 'password-reset' },
  })
  console.log('Administrator password reset. All sessions revoked.')
}

main().catch((error) => {
  rl.close()
  console.error(error.message)
  process.exitCode = 1
}).finally(disconnectDatabase)

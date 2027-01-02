import readline from 'node:readline'
import 'dotenv/config'
import Admin from '../src/models/Admin.js'
import { connectDatabase, disconnectDatabase } from '../src/config/database.js'
import { validatePassword, hashPassword } from '../src/services/authService.js'
import { environment } from '../src/config/environment.js'

function question(prompt, hidden = false) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: process.stdin.isTTY,
  })
  return new Promise((resolve) => {
    if (hidden && process.stdin.isTTY) {
      process.stdout.write(prompt)
      process.stdin.setRawMode(true)
      process.stdin.resume()
      let value = ''
      process.stdin.on('data', (chunk) => {
        for (const char of chunk.toString()) {
          if (char === '\u0003') process.exit(130)
          if (char === '\r' || char === '\n') {
            process.stdin.setRawMode(false)
            process.stdin.pause()
            process.stdout.write('\n')
            rl.close()
            resolve(value)
            return
          }
          if (char === '\u007f' || char === '\b') {
            value = value.slice(0, -1)
          } else {
            value += char
          }
        }
      })
      return
    }
    rl.question(prompt, (answer) => {
      rl.close()
      resolve(answer)
    })
  })
}

async function main() {
  const emailInput = await question('Administrator email: ')
  const email = emailInput.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email)) throw new Error('Enter a valid email address.')
  const password = await question('Password: ', true)
  const confirmation = await question('Confirm password: ', true)
  if (password !== confirmation) throw new Error('Passwords do not match.')
  if (!validatePassword(password)) throw new Error('Password must have 12 characters with uppercase, lowercase, number, and symbol.')

  await connectDatabase(environment.MONGODB_URI)
  const existing = await Admin.findOne({ email })
  if (existing) throw new Error('An administrator with that email already exists.')
  await Admin.create({
    name: 'Suhaib Mustafe',
    email,
    passwordHash: await hashPassword(password),
    role: 'owner',
    isActive: true,
  })
  console.log('Administrator provisioned successfully.')
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
}).finally(async () => {
  await disconnectDatabase()
})

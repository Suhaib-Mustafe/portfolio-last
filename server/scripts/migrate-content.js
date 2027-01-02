import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const execute = process.argv.includes('--execute')
const here = path.dirname(fileURLToPath(import.meta.url))

if (!execute) {
  console.log('Migration dry run - no database writes will occur.')
  console.log('Planned idempotent operations:')
  console.log('- Profile: preserve existing record or insert the public fallback profile')
  console.log('- Projects: HabitFlow, Daabaco, Business AI Automation')
  console.log('- Skills: 5 existing categories and their technology lists')
  console.log('- Services: 5 existing services')
  console.log('- Education: 3 existing records')
  console.log('- Existing messages and collections will not be deleted or overwritten')
  console.log('Run "npm run migrate-content -- --execute" only after review.')
  process.exit(0)
}

console.log('Executing owner-approved idempotent seed migration...')
const result = spawnSync(process.execPath, [path.join(here, 'seed.js')], {
  cwd: path.resolve(here, '..'),
  stdio: 'inherit',
})
process.exit(result.status || 0)

import 'dotenv/config'
import { environment } from '../src/config/environment.js'
import { getSupabaseClient } from '../src/config/supabase.js'

async function main() {
  if (environment.STORAGE_PROVIDER !== 'supabase') {
    console.log('Storage check: local development provider selected.')
    process.exitCode = 0
    return
  }
  if (!environment.SUPABASE_SECRET_KEY && !environment.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing Supabase secret key.')
    process.exitCode = 1
    return
  }
  try {
    const supabase = getSupabaseClient()
    const result = await supabase.storage.listBuckets()
    if (result.error) {
      console.error('Unable to connect to Supabase Storage.')
      process.exitCode = 1
      return
    }
    const buckets = new Map((result.data || []).map((bucket) => [bucket.name, bucket]))
    const required = [
      [environment.SUPABASE_IMAGES_BUCKET, 'public'],
      [environment.SUPABASE_RESUMES_BUCKET, 'private'],
      [environment.SUPABASE_CERTIFICATES_BUCKET, 'private'],
    ]
    let failed = false
    let warnings = 0
    const expectedMimes = {
      [environment.SUPABASE_IMAGES_BUCKET]: ['image/jpeg', 'image/png', 'image/webp'],
      [environment.SUPABASE_RESUMES_BUCKET]: ['application/pdf'],
      [environment.SUPABASE_CERTIFICATES_BUCKET]: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    }
    for (const [name, visibility] of required) {
      const bucket = buckets.get(name)
      if (!bucket) {
        console.error(`Missing bucket: ${name}`)
        failed = true
        continue
      }
      if (bucket.public !== (visibility === 'public')) {
        console.error(`Incorrect visibility for bucket: ${name}`)
        failed = true
      }
      if (bucket.public === (visibility === 'public')) {
        console.log(`PASS visibility: ${name} is ${visibility}`)
      }
      if (bucket.file_size_limit == null) {
        console.error(`Missing 5 MB file size restriction: ${name}`)
        warnings += 1
      } else if (Number(bucket.file_size_limit) !== 5 * 1024 * 1024) {
        console.error(`Unexpected file size restriction: ${name}`)
        warnings += 1
      } else {
        console.log(`PASS size: ${name} is limited to 5 MB`)
      }
      const allowed = bucket.allowed_mime_types
      if (!Array.isArray(allowed) || allowed.length === 0) {
        console.error(`WARNING unrestricted MIME types: ${name}`)
        warnings += 1
      } else {
        const mismatch = expectedMimes[name].some((mime) => !allowed.includes(mime))
          || allowed.some((mime) => !expectedMimes[name].includes(mime))
        if (mismatch) {
          console.error(`WARNING MIME restrictions differ for: ${name}`)
          warnings += 1
        } else {
          console.log(`PASS MIME: ${name}`)
        }
      }
    }
    if (failed) process.exitCode = 1
    else if (warnings > 0) process.exitCode = 2
    else console.log('PASS Supabase Storage configuration check.')
  } catch {
    console.error('Supabase Storage connection failed.')
    process.exitCode = 1
  }
}

main()

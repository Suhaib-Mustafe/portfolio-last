import { createClient } from '@supabase/supabase-js'
import { environment } from './environment.js'

let client = null

export function getSupabaseClient() {
  if (client) return client
  const key = environment.SUPABASE_SECRET_KEY || environment.SUPABASE_SERVICE_ROLE_KEY
  if (!environment.SUPABASE_URL || !key) {
    const error = new Error('Supabase storage is not configured.')
    error.statusCode = 503
    throw error
  }
  client = createClient(environment.SUPABASE_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
  return client
}

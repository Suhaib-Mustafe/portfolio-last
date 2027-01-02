import 'dotenv/config'
import { z } from 'zod'

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required').refine(
    (value) => /^mongodb(?:\+srv)?:\/\//.test(value),
    'MONGODB_URI must be a MongoDB connection URI',
  ),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  ALLOWED_ORIGINS: z.string().trim().min(1).default('http://localhost:5173,http://127.0.0.1:5173'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  SMTP_HOST: z.string().trim().min(1).default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().trim().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  EMAIL_FROM: z.string().trim().optional().default(''),
  CONTACT_RECEIVER_EMAIL: z.string().trim().email().optional().default('suhaybmustafe548@gmail.com'),
  EMAIL_NOTIFICATIONS_ENABLED: z.enum(['true', 'false']).default('false'),
  AUTO_REPLY_ENABLED: z.enum(['true', 'false']).default('false'),
  CONTACT_RATE_LIMIT: z.coerce.number().int().min(1).max(1000).default(5),
  CONTACT_RATE_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
  EMAIL_NOTIFICATION_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(20).default(4),
  JWT_ACCESS_SECRET: z.string().min(32).optional(),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),
  JWT_ISSUER: z.string().trim().min(1).default('suhaib-tech'),
  JWT_AUDIENCE: z.string().trim().min(1).default('suhaib-tech-admin'),
  ACCESS_TOKEN_MINUTES: z.coerce.number().int().min(1).max(60).default(15),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  BCRYPT_WORK_FACTOR: z.coerce.number().int().min(4).max(14).default(12),
  AUTH_LOGIN_LIMIT: z.coerce.number().int().min(1).max(100).default(5),
  AUTH_LOGIN_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
  STORAGE_PROVIDER: z.enum(['local', 'supabase']).default('local'),
  SUPABASE_URL: z.string().url().optional().default('https://lebsivniojafjunpmcri.supabase.co'),
  SUPABASE_SECRET_KEY: z.string().trim().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().optional().default(''),
  SUPABASE_IMAGES_BUCKET: z.string().trim().min(1).default('portfolio-images'),
  SUPABASE_RESUMES_BUCKET: z.string().trim().min(1).default('portfolio-resumes'),
  SUPABASE_CERTIFICATES_BUCKET: z.string().trim().min(1).default('portfolio-certificates'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().min(1).max(5).default(5),
  SUPABASE_SIGNED_URL_EXPIRY: z.coerce.number().int().min(30).max(3600).default(300),
})

export function validateEnvironment(input = process.env) {
  const normalized = {
    ...input,
    MONGODB_URI: input.MONGODB_URI || (
      input.NODE_ENV === 'production'
        ? undefined
        : input.NODE_ENV === 'test'
          ? 'mongodb://127.0.0.1:27017/suhaib_portfolio_test'
          : 'mongodb://127.0.0.1:27017/suhaib_portfolio'
    ),
  }

  const result = environmentSchema.safeParse(normalized)
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
    const error = new Error('Invalid environment configuration')
    error.issues = issues
    throw error
  }

  return Object.freeze({
    ...result.data,
    allowedOrigins: result.data.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean),
  })
}

export const environment = validateEnvironment()

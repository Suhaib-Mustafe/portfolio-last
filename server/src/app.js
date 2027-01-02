import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { environment } from './config/environment.js'
import { createCorsOptions } from './config/cors.js'
import { requestId } from './middleware/requestId.js'
import { createRateLimiter } from './middleware/rateLimiter.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'
import routes from './routes/index.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const app = express()

app.disable('x-powered-by')
app.set('trust proxy', false)
app.use(helmet())
app.use(cors(createCorsOptions(environment.allowedOrigins)))
app.use(requestId)
app.use(cookieParser())
app.use(express.json({ limit: '100kb' }))
app.use(createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: environment.NODE_ENV === 'test' ? 10000 : 100,
}))
app.use(morgan(environment.NODE_ENV === 'test' ? 'tiny' : 'combined', {
  skip: () => environment.NODE_ENV === 'test',
}))

app.use('/api', routes)
const here = path.dirname(fileURLToPath(import.meta.url))
app.use('/uploads', express.static(path.resolve(here, '../uploads'), {
  dotfiles: 'deny',
  index: false,
  fallthrough: false,
}))
app.use(notFound)
app.use(errorHandler)

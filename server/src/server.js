import http from 'node:http'
import mongoose from 'mongoose'
import { app } from './app.js'
import { environment } from './config/environment.js'
import { connectDatabase, disconnectDatabase, getDatabaseStatus } from './config/database.js'
import { startNotificationWorker } from './services/emailService.js'

const server = http.createServer(app)
let shuttingDown = false
let notificationTimer = null

mongoose.connection.on('disconnected', () => {
  if (!shuttingDown && environment.NODE_ENV !== 'test') {
    console.warn('MongoDB disconnected')
  }
})

mongoose.connection.on('error', (error) => {
  if (environment.NODE_ENV !== 'test') {
    console.error('MongoDB connection error:', error.message)
  }
})

async function start() {
  try {
    await connectDatabase(environment.MONGODB_URI)
    server.listen(environment.PORT, () => {
      console.log(`Backend listening on http://localhost:${environment.PORT}`)
      console.log(`Database status: ${getDatabaseStatus()}`)
      notificationTimer = startNotificationWorker()
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exitCode = 1
  }
}

async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`Received ${signal}; shutting down`)
  if (notificationTimer) clearInterval(notificationTimer)

  server.close(async (error) => {
    if (error) {
      console.error('HTTP shutdown failed:', error.message)
      process.exitCode = 1
    }
    try {
      await disconnectDatabase()
    } catch (error) {
      console.error('Database shutdown failed:', error.message)
      process.exitCode = 1
    } finally {
      process.exit(process.exitCode || 0)
    }
  })

  setTimeout(() => process.exit(1), 10000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

start()

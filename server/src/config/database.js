import mongoose from 'mongoose'

let connectPromise = null

export async function connectDatabase(uri) {
  if (mongoose.connection.readyState === 1) return mongoose.connection
  if (connectPromise) return connectPromise

  connectPromise = mongoose.connect(uri, {
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
  }).then(() => mongoose.connection).finally(() => {
    connectPromise = null
  })
  return connectPromise
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}

export function getDatabaseStatus() {
  return {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }[mongoose.connection.readyState] || 'unknown'
}

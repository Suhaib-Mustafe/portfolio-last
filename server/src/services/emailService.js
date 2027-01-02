import Message from '../models/Message.js'
import { environment } from '../config/environment.js'
import { createEmailTransport, getEmailSender } from '../config/email.js'
import { createContactNotification } from '../templates/contactNotification.js'
import { createAutoReply } from '../templates/autoReply.js'

const retryMinutes = [1, 5, 15]

export function calculateNextRetry(attemptsMade, maxAttempts, now = Date.now()) {
  if (attemptsMade >= maxAttempts) return null
  const retryIndex = Math.min(attemptsMade - 1, retryMinutes.length - 1)
  return new Date(now + retryMinutes[retryIndex] * 60 * 1000)
}

function sanitizedFailure() {
  return 'SMTP delivery failed'
}

export async function sendNotification(record, transport) {
  if (environment.EMAIL_NOTIFICATIONS_ENABLED !== 'true') {
    return { sent: false, disabled: true }
  }
  const sender = getEmailSender()
  if (!environment.SMTP_USER || !sender) {
    throw new Error('SMTP is not configured')
  }
  const email = createContactNotification(record)
  const mailTransport = createEmailTransport({ transport })
  await mailTransport.sendMail({
    from: sender,
    to: environment.CONTACT_RECEIVER_EMAIL,
    replyTo: record.email,
    subject: email.subject,
    text: email.text,
    html: email.html,
  })
  return { sent: true }
}

export async function sendAutoReply(record, transport) {
  if (environment.AUTO_REPLY_ENABLED !== 'true') return { sent: false, disabled: true }
  if (!environment.SMTP_USER) return { sent: false, disabled: true }
  const recent = await Message.findOne({
    email: record.email,
    autoReplySentAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
  }).select('_id').lean()
  if (recent) return { sent: false, suppressed: true }
  const email = createAutoReply(record)
  const mailTransport = createEmailTransport({ transport })
  await mailTransport.sendMail({
    from: getEmailSender(),
    to: record.email,
    subject: email.subject,
    text: email.text,
    html: email.html,
  })
  await Message.updateOne({ _id: record._id }, { $set: { autoReplySentAt: new Date() } })
  return { sent: true }
}

export async function processNotification(recordId, transport) {
  const staleBefore = new Date(Date.now() - 2 * 60 * 1000)
  const record = await Message.findOneAndUpdate(
    {
      _id: recordId,
      $or: [
        { notificationStatus: 'pending', nextRetryAt: { $lte: new Date() } },
        { notificationStatus: 'failed', nextRetryAt: { $lte: new Date() } },
        { notificationStatus: 'processing', updatedAt: { $lte: staleBefore } },
      ],
    },
    { $set: { notificationStatus: 'processing' } },
    { new: true },
  )
  if (!record) return null

  const nextAttempt = record.notificationAttempts + 1
  try {
    const delivery = await sendNotification(record, transport)
    if (delivery.disabled) {
      await Message.updateOne(
        { _id: record._id, notificationStatus: 'processing' },
        { $set: { notificationStatus: 'disabled', notificationAttempts: nextAttempt, nextRetryAt: null } },
      )
      return { status: 'disabled', recordId: String(record._id) }
    }
    await Message.updateOne(
      { _id: record._id, notificationStatus: 'processing' },
      {
        $set: {
          notificationStatus: 'sent',
          notificationAttempts: nextAttempt,
          notificationSentAt: new Date(),
          nextRetryAt: null,
          lastNotificationError: null,
        },
      },
    )
    try {
      await sendAutoReply(record, transport)
    } catch {
      // Auto-reply failure does not change primary notification delivery status.
    }
    return { status: 'sent', recordId: String(record._id) }
  } catch {
    const maxAttempts = environment.EMAIL_NOTIFICATION_MAX_ATTEMPTS
    const attemptsMade = nextAttempt
    const shouldRetry = attemptsMade < maxAttempts
    const nextRetryAt = shouldRetry ? calculateNextRetry(attemptsMade, maxAttempts) : null
    await Message.updateOne(
      { _id: record._id, notificationStatus: 'processing' },
      {
        $set: {
          notificationStatus: shouldRetry ? 'pending' : 'failed',
          notificationAttempts: attemptsMade,
          nextRetryAt,
          lastNotificationError: sanitizedFailure(),
        },
      },
    )
    return { status: shouldRetry ? 'pending' : 'failed', recordId: String(record._id) }
  }
}

export async function processDueNotifications(transport) {
  const staleBefore = new Date(Date.now() - 2 * 60 * 1000)
  const records = await Message.find({
    $or: [
      { notificationStatus: 'pending', nextRetryAt: { $lte: new Date() } },
      { notificationStatus: 'failed', nextRetryAt: { $lte: new Date() } },
      { notificationStatus: 'processing', updatedAt: { $lte: staleBefore } },
    ],
  }).limit(25).select('_id')
  for (const record of records) {
    await processNotification(record._id, transport)
  }
}

export function startNotificationWorker(intervalMs = 30 * 1000) {
  if (environment.NODE_ENV === 'test') return null
  const timer = setInterval(() => {
    processDueNotifications().catch(() => {})
  }, intervalMs)
  timer.unref()
  return timer
}

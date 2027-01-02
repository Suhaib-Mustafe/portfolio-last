import Message from '../models/Message.js'
import ActivityLog from '../models/ActivityLog.js'
import { environment } from '../config/environment.js'
import { createEmailTransport, getEmailSender } from '../config/email.js'
import { randomUUID } from 'node:crypto'

const allowedUpdates = new Set(['status', 'isRead', 'isStarred', 'repliedAt'])

export async function listMessages(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
    const filter = {}
    if (req.query.filter === 'unread') filter.isRead = false
    if (req.query.filter === 'read') filter.isRead = true
    if (req.query.filter === 'starred') filter.isStarred = true
    if (req.query.filter === 'archived') filter.status = 'archived'
    if (req.query.filter === 'replied') filter.status = 'replied'
    if (req.query.inquiryType) filter.inquiryType = req.query.inquiryType
    if (req.query.search) {
      const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
        { message: { $regex: escaped, $options: 'i' } },
      ]
    }
    if (req.query.from || req.query.to) {
      filter.createdAt = {}
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from)
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to)
    }
    const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }
    const [items, total] = await Promise.all([
      Message.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Message.countDocuments(filter),
    ])
    res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } })
  } catch (error) {
    next(error)
  }
}

export async function getMessage(req, res, next) {
  try {
    const message = await Message.findById(req.params.id)
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' })
    if (!message.isRead) {
      message.isRead = true
      if (message.status === 'new') message.status = 'read'
      await message.save()
      await ActivityLog.create({ adminId: req.admin._id, action: 'message_read', resourceType: 'message', resourceId: String(message._id) })
    }
    res.json({ success: true, data: message })
  } catch (error) {
    next(error)
  }
}

export async function updateMessage(req, res, next) {
  try {
    const updates = {}
    for (const key of allowedUpdates) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[key] = req.body[key]
    }
    if (Object.prototype.hasOwnProperty.call(updates, 'isRead')) {
      updates.status = updates.isRead ? (req.body.status || 'read') : 'new'
    }
    if (updates.status === 'replied') updates.repliedAt = updates.repliedAt || new Date()
    const message = await Message.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true })
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' })
    await ActivityLog.create({ adminId: req.admin._id, action: 'message_update', resourceType: 'message', resourceId: String(message._id) })
    res.json({ success: true, data: message })
  } catch (error) {
    next(error)
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'archived', isRead: true } },
      { new: true },
    )
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' })
    await ActivityLog.create({ adminId: req.admin._id, action: 'message_archive', resourceType: 'message', resourceId: String(message._id) })
    res.json({ success: true, message: 'Message archived.' })
  } catch (error) {
    next(error)
  }
}

export async function replyMessage(req, res, next) {
  try {
    const { subject, body } = req.body
    if (!subject || typeof subject !== 'string' || !body || typeof body !== 'string') {
      return res.status(422).json({ success: false, message: 'Subject and message body are required.' })
    }
    if (subject.length > 200 || body.length > 10000) {
      return res.status(422).json({ success: false, message: 'Reply content is too long.' })
    }
    const message = await Message.findById(req.params.id)
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' })
    if (message.replyDeliveryId) {
      return res.status(409).json({ success: false, message: 'A reply has already been sent for this message.' })
    }
    const sender = getEmailSender()
    if (environment.EMAIL_NOTIFICATIONS_ENABLED !== 'true' || !environment.SMTP_USER || !sender) {
      return res.status(503).json({ success: false, message: 'Email delivery is not configured.' })
    }
    const transport = createEmailTransport()
    message.replyAttempts = (message.replyAttempts || 0) + 1
    try {
      await transport.sendMail({
        from: sender,
        to: message.email,
        replyTo: environment.CONTACT_RECEIVER_EMAIL,
        subject: subject.trim(),
        text: body.trim(),
      })
    } catch {
      message.replyError = 'SMTP delivery failed'
      await message.save()
      await ActivityLog.create({ adminId: req.admin._id, action: 'message_reply', resourceType: 'message', resourceId: String(message._id), outcome: 'failure' })
      return res.status(502).json({ success: false, message: 'Unable to deliver the reply right now.' })
    }
    const deliveryId = randomUUID()
    message.status = 'replied'
    message.isRead = true
    message.repliedAt = new Date()
    message.replySentAt = new Date()
    message.replyError = null
    message.replyDeliveryId = deliveryId
    await message.save()
    await ActivityLog.create({ adminId: req.admin._id, action: 'message_reply', resourceType: 'message', resourceId: String(message._id) })
    res.json({ success: true, message: 'Reply sent.', data: { delivered: true } })
  } catch (error) {
    await ActivityLog.create({ adminId: req.admin?._id, action: 'message_reply', resourceType: 'message', resourceId: req.params.id, outcome: 'failure' }).catch(() => {})
    next(error)
  }
}

import { Router } from 'express'
import { authenticateAdmin, requireCsrf, requireOwner } from '../middleware/authenticateAdmin.js'
import { getDashboard } from '../controllers/dashboardController.js'
import { listMessages, getMessage, updateMessage, deleteMessage, replyMessage } from '../controllers/messageController.js'
import { contentModels, createCollectionController } from '../controllers/contentController.js'
import ActivityLog from '../models/ActivityLog.js'
import Project from '../models/Project.js'
import Analytics from '../models/Analytics.js'
import Profile from '../models/Profile.js'
import Session from '../models/Session.js'
import Message from '../models/Message.js'

const router = Router()
router.use(authenticateAdmin, requireOwner)

router.get('/dashboard', getDashboard)

router.get('/messages', listMessages)
router.get('/messages/:id', getMessage)
router.patch('/messages/:id', requireCsrf, updateMessage)
router.delete('/messages/:id', requireCsrf, deleteMessage)
router.post('/messages/:id/reply', requireCsrf, replyMessage)
router.post('/messages/:id/restore', requireCsrf, async (req, res, next) => {
  try {
    const message = await Message.findByIdAndUpdate(req.params.id, { $set: { status: 'read', isRead: true } }, { new: true })
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' })
    res.json({ success: true, data: message })
  } catch (error) { next(error) }
})
router.delete('/messages/:id/permanent', requireCsrf, async (req, res, next) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id)
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' })
    res.json({ success: true, message: 'Message deleted.' })
  } catch (error) { next(error) }
})

for (const resourceName of Object.keys(contentModels)) {
  if (resourceName === 'profile') continue
  const controller = createCollectionController(resourceName)
  router.get(`/${resourceName}`, controller.list)
  router.post(`/${resourceName}`, requireCsrf, controller.create)
  router.get(`/${resourceName}/:id`, controller.get)
  router.patch(`/${resourceName}/:id`, requireCsrf, controller.update)
  router.delete(`/${resourceName}/:id`, requireCsrf, controller.remove)
}

router.get('/profile', async (req, res, next) => {
  try {
    const profile = await Profile.findOne()
    res.json({ success: true, data: profile })
  } catch (error) { next(error) }
})
router.patch('/profile', requireCsrf, async (req, res, next) => {
  try {
    const allowed = ['fullName','displayName','professionalTitle','biography','detailedBiography','availabilityStatus','email','phone','location','profileImage','cvFile','cvFileName','cvUpdatedAt','githubUrl','linkedinUrl','whatsappUrl','languages']
    const updates = {}
    for (const field of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field]
    }
    let profile = await Profile.findOne()
    if (!profile) profile = new Profile(updates)
    else {
      for (const [key, value] of Object.entries(updates)) profile[key] = value
    }
    await profile.save()
    res.json({ success: true, data: profile })
  } catch (error) { next(error) }
})

router.post('/projects/:id/duplicate', requireCsrf, async (req, res, next) => {
  try {
    const source = await Project.findById(req.params.id).lean()
    if (!source) return res.status(404).json({ success: false, message: 'Project not found.' })
    delete source._id
    source.title = `${source.title} Copy`
    source.slug = `${source.slug}-copy-${Date.now().toString().slice(-6)}`
    source.published = false
    source.projectStatus = 'In Development'
    const duplicate = await Project.create(source)
    res.status(201).json({ success: true, data: duplicate })
  } catch (error) { next(error) }
})

router.patch('/projects/:id/gallery', requireCsrf, async (req, res, next) => {
  try {
    if (!Array.isArray(req.body.gallery)) {
      return res.status(422).json({ success: false, message: 'Gallery must be an ordered list.' })
    }
    if (req.body.gallery.length > 10) {
      return res.status(422).json({ success: false, message: 'A project gallery supports up to 10 images.' })
    }
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: { screenshots: req.body.gallery } },
      { new: true, runValidators: true },
    )
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' })
    res.json({ success: true, data: project })
  } catch (error) { next(error) }
})

router.get('/activity', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20))
    const filter = {}
    if (req.query.action) filter.action = req.query.action
    if (req.query.resourceType) filter.resourceType = req.query.resourceType
    const [items, total] = await Promise.all([
      ActivityLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      ActivityLog.countDocuments(filter),
    ])
    res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } })
  } catch (error) { next(error) }
})

router.get('/settings/sessions', async (req, res) => {
  const sessions = await Session.find({ adminId: req.admin._id }).sort({ createdAt: -1 }).lean()
  res.json({ success: true, data: sessions.map((session) => ({
    id: session._id,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    revokedAt: session.revokedAt,
    userAgent: session.userAgent,
  })) })
})

router.get('/analytics', async (req, res, next) => {
  try {
    const rangeDays = Math.min(90, Math.max(1, Number(req.query.days) || 30))
    const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000)
    const [daily, byType, projects] = await Promise.all([
      Analytics.aggregate([
        { $match: { occurredAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$occurredAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Analytics.aggregate([
        { $match: { occurredAt: { $gte: since } } },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ]),
      Analytics.aggregate([
        { $match: { occurredAt: { $gte: since }, eventType: 'project_view' } },
        { $group: { _id: '$resourceId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ])
    res.json({ success: true, data: { daily, byType, projects } })
  } catch (error) { next(error) }
})

export default router

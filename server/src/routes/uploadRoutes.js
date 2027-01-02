import { Router } from 'express'
import { authenticateAdmin, requireOwner, requireCsrf } from '../middleware/authenticateAdmin.js'
import { upload } from '../middleware/uploadMiddleware.js'
import { storeUpload, createSignedUrl, deleteStoredMedia } from '../services/mediaService.js'
import Profile from '../models/Profile.js'
import ActivityLog from '../models/ActivityLog.js'
import { validateUploadFile } from '../validators/uploadValidator.js'
import Project from '../models/Project.js'
import Certificate from '../models/Certificate.js'
import Media from '../models/Media.js'

const router = Router()
router.use(authenticateAdmin, requireOwner, requireCsrf)

router.post('/', upload.single('file'), async (req, res, next) => {
  let stored = null
  let databaseSaved = false
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file was uploaded.' })
    const kind = ['profile', 'project', 'certificate', 'resume'].includes(req.body.kind) ? req.body.kind : null
    if (!kind) return res.status(400).json({ success: false, message: 'Unsupported upload purpose.' })
    const validationError = validateUploadFile(req.file, kind)
    if (validationError) return res.status(validationError.includes('too large') ? 413 : 422).json({ success: false, message: validationError })
    const limit = 5 * 1024 * 1024
    if (req.file.size > limit) return res.status(413).json({ success: false, message: 'The uploaded file is too large.' })
    const ownerId = req.body.ownerId || null
    if (kind === 'project') {
      if (!ownerId) return res.status(400).json({ success: false, message: 'A project ID is required.' })
      if (!(await Project.findById(ownerId).select('_id'))) return res.status(404).json({ success: false, message: 'Project not found.' })
    }
    if (kind === 'certificate') {
      if (!ownerId) return res.status(400).json({ success: false, message: 'A certificate ID is required.' })
      if (!(await Certificate.findById(ownerId).select('_id'))) return res.status(404).json({ success: false, message: 'Certificate not found.' })
    }
    stored = await storeUpload(req.file, kind, ownerId)
    if (kind === 'resume') {
      const profile = await Profile.findOne()
      if (!profile) return res.status(404).json({ success: false, message: 'Profile must be created before uploading a CV.' })
      const previousStorage = profile.cvStorage ? { ...profile.cvStorage } : null
      profile.cvFile = stored.url || stored.path
      profile.cvFileName = 'Suhaib-Mustafe-CV.pdf'
      profile.cvUpdatedAt = new Date()
      profile.cvStorage = {
        provider: stored.provider,
        bucket: stored.bucket || null,
        path: stored.path,
        contentType: stored.contentType,
        size: stored.size,
      }
      await profile.save()
      if (previousStorage?.path && previousStorage.path !== stored.path) {
        const previousMedia = await Media.findOne({ bucket: previousStorage.bucket || null, path: previousStorage.path })
        if (previousMedia) await deleteStoredMedia(previousMedia).catch(() => {})
      }
    } else if (kind === 'profile') {
      const profile = await Profile.findOne()
      if (!profile) return res.status(404).json({ success: false, message: 'Profile must be created before uploading a profile image.' })
      profile.profileImage = stored.url
      await profile.save()
    } else if (kind === 'project' && req.body.ownerId) {
      const project = await Project.findById(req.body.ownerId)
      if (!project) return res.status(404).json({ success: false, message: 'Project not found.' })
      if (req.body.gallery === 'true') project.screenshots = [...(project.screenshots || []), stored.url].filter(Boolean)
      else project.coverImage = stored.url
      await project.save()
    } else if (kind === 'certificate' && req.body.ownerId) {
      const certificate = await Certificate.findById(req.body.ownerId)
      if (!certificate) return res.status(404).json({ success: false, message: 'Certificate not found.' })
      if (req.file.mimetype === 'application/pdf') certificate.certificatePdf = stored.url
      else certificate.certificateImage = stored.url
      certificate.certificateStorage = {
        provider: stored.provider,
        bucket: stored.bucket || null,
        path: stored.path,
        contentType: stored.contentType,
        size: stored.size,
      }
      await certificate.save()
    }
    databaseSaved = true
    await ActivityLog.create({
      adminId: req.admin._id,
      action: kind === 'resume' ? 'cv_replace' : 'media_upload',
      resourceType: kind,
      outcome: 'success',
    }).catch(() => {})
    res.status(201).json({ success: true, data: stored })
  } catch (error) {
    if (stored && !databaseSaved) {
      const media = await Media.findOne({ path: stored.path })
      if (media) await deleteStoredMedia(media).catch(() => {})
    }
    next(error)
  }
})

router.get('/resume', async (req, res, next) => {
  try {
    const profile = await Profile.findOne().select('cvFile cvFileName cvUpdatedAt cvStorage').lean()
    if (!profile?.cvStorage?.path) return res.json({ success: true, data: null })
    let previewUrl = null
    if (profile.cvStorage.provider === 'supabase') {
      const media = await Media.findOne({ bucket: profile.cvStorage.bucket, path: profile.cvStorage.path }).lean()
      if (media) previewUrl = await createSignedUrl(media)
    } else if (profile.cvStorage.provider === 'local') {
      previewUrl = '/api/resume/download'
    }
    res.json({
      success: true,
      data: {
        filename: profile.cvFileName || 'Suhaib-Mustafe-CV.pdf',
        size: profile.cvStorage.size || null,
        uploadedAt: profile.cvUpdatedAt || null,
        previewUrl,
      },
    })
  } catch (error) { next(error) }
})

router.delete('/resume', async (req, res, next) => {
  try {
    const profile = await Profile.findOne()
    if (!profile?.cvStorage?.path) return res.status(404).json({ success: false, message: 'Resume not found.' })
    const media = await Media.findOne({ bucket: profile.cvStorage.bucket || null, path: profile.cvStorage.path })
    if (media) await deleteStoredMedia(media).catch(() => {})
    profile.cvFile = null
    profile.cvFileName = 'Suhaib-Mustafe-CV.pdf'
    profile.cvUpdatedAt = null
    profile.cvStorage = {}
    await profile.save()
    res.json({ success: true, message: 'Resume removed.' })
  } catch (error) { next(error) }
})

router.get('/certificates/:id/preview', async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
    if (!certificate?.certificateStorage?.path) return res.status(404).json({ success: false, message: 'Certificate file not found.' })
    if (certificate.certificateStorage.provider !== 'supabase') {
      return res.json({ success: true, data: { previewUrl: certificate.certificateImage || certificate.certificatePdf || null } })
    }
    const media = await Media.findOne({ bucket: certificate.certificateStorage.bucket, path: certificate.certificateStorage.path }).lean()
    if (!media) return res.status(404).json({ success: false, message: 'Certificate file not found.' })
    res.json({ success: true, data: { previewUrl: await createSignedUrl(media) } })
  } catch (error) { next(error) }
})

router.delete('/certificates/:id', async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
    if (!certificate?.certificateStorage?.path) return res.status(404).json({ success: false, message: 'Certificate file not found.' })
    const media = await Media.findOne({ bucket: certificate.certificateStorage.bucket || null, path: certificate.certificateStorage.path })
    if (media) await deleteStoredMedia(media).catch(() => {})
    certificate.certificateStorage = {}
    certificate.certificateImage = null
    certificate.certificatePdf = null
    await certificate.save()
    res.json({ success: true, message: 'Certificate file removed.' })
  } catch (error) { next(error) }
})

export default router

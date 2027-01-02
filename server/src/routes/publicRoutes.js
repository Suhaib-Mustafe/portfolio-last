import { Router } from 'express'
import Profile from '../models/Profile.js'
import Project from '../models/Project.js'
import Skill from '../models/Skill.js'
import Service from '../models/Service.js'
import Education from '../models/Education.js'
import Experience from '../models/Experience.js'
import Certificate from '../models/Certificate.js'
import Analytics from '../models/Analytics.js'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { createSignedUrl, localPrivateUploadDirectory } from '../services/mediaService.js'
import Media from '../models/Media.js'

const router = Router()

router.get('/profile', async (req, res, next) => {
  try {
    const profile = await Profile.findOne().select('fullName displayName professionalTitle biography detailedBiography availabilityStatus email phone location profileImage cvFile cvFileName cvUpdatedAt githubUrl linkedinUrl whatsappUrl languages').lean()
    res.json({ success: true, data: profile })
  } catch (error) { next(error) }
})

router.get('/certificates/:id/file', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      published: true,
      status: 'confirmed',
    }).lean()
    if (!certificate?.certificateStorage?.path) return res.status(404).json({ success: false, message: 'Certificate file is unavailable.' })
    if (certificate.certificateStorage.provider === 'supabase') {
      const media = await Media.findOne({
        provider: 'supabase',
        bucket: certificate.certificateStorage.bucket,
        path: certificate.certificateStorage.path,
      }).lean()
      if (!media) return res.status(404).json({ success: false, message: 'Certificate file is unavailable.' })
      return res.redirect(await createSignedUrl(media))
    }
    if (certificate.certificateStorage.provider === 'local') {
      const filePath = path.join(localPrivateUploadDirectory, path.basename(certificate.certificateStorage.path))
      if (!fs.existsSync(filePath)) return res.status(404).json({ success: false, message: 'Certificate file is unavailable.' })
      res.setHeader('Content-Type', certificate.certificateStorage.contentType || 'application/pdf')
      res.setHeader('Content-Disposition', 'inline')
      return fs.createReadStream(filePath).pipe(res)
    }
    if (certificate.certificateImage) return res.redirect(certificate.certificateImage)
    if (certificate.certificatePdf) return res.redirect(certificate.certificatePdf)
    return res.status(404).json({ success: false, message: 'Certificate file is unavailable.' })
  } catch (error) { next(error) }
})

function publicList(Model, sort = { displayOrder: 1, createdAt: -1 }) {
  return async (req, res, next) => {
    try {
      const items = await Model.find({ published: true }).sort(sort).select('-__v').lean()
      res.json({ success: true, data: items })
    } catch (error) { next(error) }
  }
}

router.get('/projects', publicList(Project, { displayOrder: 1, createdAt: -1 }))
router.get('/projects/:slug', async (req, res, next) => {
  try {
    const item = await Project.findOne({ slug: req.params.slug, published: true }).select('-__v').lean()
    if (!item) return res.status(404).json({ success: false, message: 'Project not found.' })
    res.json({ success: true, data: item })
  } catch (error) { next(error) }
})
router.get('/skills', publicList(Skill, { displayOrder: 1 }))
router.get('/services', publicList(Service, { displayOrder: 1 }))
router.get('/education', publicList(Education, { displayOrder: 1 }))
router.get('/experience', publicList(Experience, { displayOrder: 1 }))
router.get('/certificates', async (req, res, next) => {
  try {
    const items = await Certificate.find({ published: true, status: 'confirmed' }).sort({ displayOrder: 1 }).lean()
    res.json({ success: true, data: items })
  } catch (error) { next(error) }
})

router.get('/resume', async (req, res, next) => {
  try {
    const profile = await Profile.findOne().select('cvFile cvFileName cvUpdatedAt').lean()
    res.json({ success: true, data: profile?.cvFile ? profile : null })
  } catch (error) { next(error) }
})

router.get('/resume/download', async (req, res, next) => {
  try {
    const profile = await Profile.findOne().select('cvFile cvFileName cvStorage').lean()
    if (!profile?.cvFile) return res.status(404).json({ success: false, message: 'Resume is unavailable.' })
    if (profile.cvStorage?.provider === 'supabase') {
      const media = await Media.findOne({ provider: 'supabase', bucket: profile.cvStorage.bucket, path: profile.cvStorage.path }).lean()
      if (!media) return res.status(404).json({ success: false, message: 'Resume is unavailable.' })
      const signedUrl = await createSignedUrl(media)
      return res.redirect(signedUrl)
    }
    if (profile.cvStorage?.provider === 'local') {
      const filePath = path.join(localPrivateUploadDirectory, path.basename(profile.cvStorage.path))
      if (!fs.existsSync(filePath)) return res.status(404).json({ success: false, message: 'Resume is unavailable.' })
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', 'attachment; filename="Suhaib-Mustafe-CV.pdf"')
      return fs.createReadStream(filePath).pipe(res)
    }
    res.redirect(profile.cvFile)
  } catch (error) { next(error) }
})

router.get('/portfolio', async (req, res, next) => {
  try {
    const [profile, projects, skills, services, education, experience, certificates] = await Promise.all([
      Profile.findOne().lean(),
      Project.find({ published: true }).sort({ displayOrder: 1 }).lean(),
      Skill.find({ published: true }).sort({ displayOrder: 1 }).lean(),
      Service.find({ published: true }).sort({ displayOrder: 1 }).lean(),
      Education.find({ published: true }).sort({ displayOrder: 1 }).lean(),
      Experience.find({ published: true }).sort({ displayOrder: 1 }).lean(),
      Certificate.find({ published: true, status: 'confirmed' }).sort({ displayOrder: 1 }).lean(),
    ])
    res.json({ success: true, data: { profile, projects, skills, services, education, experience, certificates } })
  } catch (error) { next(error) }
})

router.post('/analytics/events', async (req, res, next) => {
  try {
    const allowed = new Set(['page_view', 'project_view', 'contact_success', 'cv_download', 'github_click', 'linkedin_click'])
    if (!allowed.has(req.body.eventType)) return res.status(422).json({ success: false, message: 'Invalid analytics event.' })
    const sessionHash = req.headers['x-analytics-session']
      ? createHash('sha256').update(String(req.headers['x-analytics-session'])).digest('hex')
      : null
    await Analytics.create({
      eventType: req.body.eventType,
      path: typeof req.body.path === 'string' ? req.body.path.slice(0, 500) : null,
      resourceId: typeof req.body.resourceId === 'string' ? req.body.resourceId.slice(0, 100) : null,
      sessionHash,
    })
    res.status(201).json({ success: true })
  } catch (error) { next(error) }
})

export default router

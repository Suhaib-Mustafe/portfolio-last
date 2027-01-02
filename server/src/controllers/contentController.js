import Project from '../models/Project.js'
import Skill from '../models/Skill.js'
import Service from '../models/Service.js'
import Education from '../models/Education.js'
import Experience from '../models/Experience.js'
import Certificate from '../models/Certificate.js'
import Profile from '../models/Profile.js'
import ActivityLog from '../models/ActivityLog.js'

export const contentModels = {
  projects: Project,
  skills: Skill,
  services: Service,
  education: Education,
  experience: Experience,
  certificates: Certificate,
  profile: Profile,
}

const publicFields = {
  projects: 'title slug category shortDescription description problem solution role contributions features technologies screenshots coverImage githubUrl liveUrl projectStatus featured visualType displayOrder published',
  skills: 'name category icon description displayOrder published',
  services: 'title slug description icon visualType displayOrder published',
  education: 'institution qualification description startDate endDate status displayOrder published',
  experience: 'company position employmentType description responsibilities startDate endDate current location published',
  certificates: 'title issuer issueDate expirationDate credentialId verificationUrl certificateImage certificatePdf status published displayOrder',
  profile: 'fullName displayName professionalTitle biography email phone location profileImage cvFile cvFileName cvUpdatedAt githubUrl linkedinUrl whatsappUrl languages',
}

const editableFields = {
  projects: ['title','slug','category','shortDescription','description','problem','solution','challenges','role','contributions','features','technologies','results','screenshots','coverImage','githubUrl','liveUrl','projectStatus','featured','visualType','displayOrder','published'],
  skills: ['name','category','icon','description','proficiencyLevel','displayOrder','published'],
  services: ['title','slug','description','detailedDescription','icon','visualType','features','contactCta','displayOrder','published'],
  education: ['institution','qualification','degreeOrDiploma','description','startDate','endDate','status','displayOrder','published'],
  experience: ['company','position','employmentType','description','responsibilities','achievements','technologies','startDate','endDate','current','location','published'],
  certificates: ['title','issuer','issueDate','expirationDate','credentialId','verificationUrl','certificateImage','certificatePdf','status','published','displayOrder'],
  profile: ['fullName','displayName','professionalTitle','biography','detailedBiography','availabilityStatus','email','phone','location','profileImage','cvFile','cvFileName','cvUpdatedAt','githubUrl','linkedinUrl','whatsappUrl','languages'],
}

function pickEditable(resourceName, body) {
  const fields = editableFields[resourceName] || []
  const output = {}
  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) output[field] = body[field]
  }
  return output
}

function pickPublic(resource, fields) {
  const allowed = fields.split(' ')
  const output = {}
  for (const key of allowed) {
    if (resource[key] !== undefined) output[key] = resource[key]
  }
  return output
}

export function createPublicRouterHandlers() {
  return {
    profile: async (req, res) => {
      const profile = await Profile.findOne().lean()
      res.json({ success: true, data: profile ? pickPublic(profile, publicFields.profile) : null })
    },
  }
}

export async function logAdminAction(req, action, resourceType, resourceId = null, outcome = 'success', details = null) {
  await ActivityLog.create({ adminId: req.admin?._id || null, action, resourceType, resourceId, outcome, details }).catch(() => {})
}

export function createCollectionController(resourceName) {
  const Model = contentModels[resourceName]
  return {
    list: async (req, res, next) => {
      try {
        const page = Math.max(1, Number(req.query.page) || 1)
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20))
        const filter = {}
        if (req.query.search) {
          const searchFields = resourceName === 'projects'
            ? ['title', 'category', 'slug']
            : resourceName === 'skills'
              ? ['name', 'category']
              : resourceName === 'services'
                ? ['title', 'slug']
                : ['title', 'name', 'institution', 'company', 'issuer', 'qualification', 'position']
          const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          filter.$or = searchFields.map((field) => ({ [field]: { $regex: escaped, $options: 'i' } }))
        }
        if (req.query.published === 'true') filter.published = true
        if (req.query.published === 'false') filter.published = false
        const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : { displayOrder: 1, createdAt: -1 }
        const [items, total] = await Promise.all([
          Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
          Model.countDocuments(filter),
        ])
        res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } })
      } catch (error) {
        next(error)
      }
    },
    get: async (req, res, next) => {
      try {
        const item = await Model.findById(req.params.id)
        if (!item) return res.status(404).json({ success: false, message: 'Record not found.' })
        res.json({ success: true, data: item })
      } catch (error) {
        next(error)
      }
    },
    create: async (req, res, next) => {
      try {
        const item = await Model.create(pickEditable(resourceName, req.body))
        await logAdminAction(req, `${resourceName}_create`, resourceName, String(item._id))
        res.status(201).json({ success: true, data: item })
      } catch (error) {
        next(error)
      }
    },
    update: async (req, res, next) => {
      try {
        const item = await Model.findByIdAndUpdate(req.params.id, { $set: pickEditable(resourceName, req.body) }, { new: true, runValidators: true })
        if (!item) return res.status(404).json({ success: false, message: 'Record not found.' })
        await logAdminAction(req, `${resourceName}_update`, resourceName, String(item._id))
        res.json({ success: true, data: item })
      } catch (error) {
        next(error)
      }
    },
    remove: async (req, res, next) => {
      try {
        const item = await Model.findByIdAndDelete(req.params.id)
        if (!item) return res.status(404).json({ success: false, message: 'Record not found.' })
        await logAdminAction(req, `${resourceName}_delete`, resourceName, String(item._id))
        res.json({ success: true, message: 'Record deleted.' })
      } catch (error) {
        next(error)
      }
    },
  }
}

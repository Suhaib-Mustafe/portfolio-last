import { useEffect, useMemo, useState } from 'react'
import { PublicContentContext } from './PublicContent.js'
import { personal } from '../data/personal'
import { projects as fallbackProjects } from '../data/projects'
import { skillCategories as fallbackSkills } from '../data/skills'
import { services as fallbackServices } from '../data/services'
import { journey as fallbackJourney, certifications as fallbackCertifications } from '../data/journey'

function mapProjects(items) {
  return items.map((item) => ({
    id: item.slug,
    slug: item.slug,
    title: item.title,
    category: item.category,
    role: item.role,
    status: item.projectStatus,
    featured: item.featured,
    visualType: item.visualType,
    description: item.description || item.shortDescription || '',
    problem: item.problem || '',
    solution: item.solution || '',
    contributions: item.contributions || [],
    features: item.features || [],
    technologies: item.technologies || [],
    githubUrl: item.githubUrl || null,
    liveUrl: item.liveUrl || null,
    screenshots: item.screenshots || [],
    coverImage: item.coverImage || null,
  }))
}

function mapSkills(items) {
  const categoryMap = {
    Frontend: ['01', 'Frontend Development'],
    Backend: ['02', 'Backend Development'],
    Database: ['03', 'Databases'],
    'AI Automation': ['04', 'AI & Automation'],
    'AI and Automation': ['04', 'AI & Automation'],
    'Tools and Deployment': ['05', 'Tools & Deployment'],
    'Development tools': ['05', 'Tools & Deployment'],
  }
  const grouped = new Map()
  for (const item of items) {
    const [number, title] = categoryMap[item.category] || ['06', item.category]
    if (!grouped.has(title)) grouped.set(title, { id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), number, title, technologies: [] })
    grouped.get(title).technologies.push(item.name)
  }
  return [...grouped.values()]
}

function mapServices(items) {
  return items.map((item, index) => ({
    number: String(index + 1).padStart(2, '0'),
    title: item.title,
    description: item.description || item.detailedDescription || '',
    detailedDescription: item.detailedDescription,
    features: item.features || [],
  }))
}

export function PublicContentProvider({ children }) {
  const [content, setContent] = useState(null)

  useEffect(() => {
    const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 10000)
    fetch(`${baseUrl}/api/public/portfolio`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Public content unavailable')
        return response.json()
      })
      .then((response) => {
        const data = response?.data
        if (!data) throw new Error('Public content unavailable')
        setContent({
          personal: data.profile ? {
            brand: 'Suhaib.tech',
            name: data.profile.fullName,
            displayName: data.profile.displayName || data.profile.fullName,
            title: data.profile.professionalTitle || personal.title,
            location: data.profile.location || personal.location,
            email: data.profile.email || personal.email,
            phone: data.profile.phone || personal.phone,
            phoneLink: (data.profile.phone || personal.phoneLink).replace(/\D/g, ''),
            github: data.profile.githubUrl || personal.github,
            linkedin: data.profile.linkedinUrl || personal.linkedin,
            whatsapp: data.profile.whatsappUrl || personal.whatsapp,
            languages: data.profile.languages?.length ? data.profile.languages : personal.languages,
            journeyStart: personal.journeyStart,
          } : personal,
          projects: mapProjects(data.projects || []),
          skillCategories: mapSkills(data.skills || []),
          services: mapServices(data.services || []),
          journey: (data.education || []).map((item) => ({
            period: `${item.startDate ? new Date(item.startDate).getFullYear() : ''}${item.endDate ? ` – ${new Date(item.endDate).getFullYear()}` : ''}`.trim(),
            title: item.institution,
            detail: item.qualification || item.degreeOrDiploma || item.description || '',
            status: item.status,
          })).concat((data.experience || []).map((item) => ({
            period: `${item.startDate ? new Date(item.startDate).getFullYear() : ''}${item.current ? ' – Present' : item.endDate ? ` – ${new Date(item.endDate).getFullYear()}` : ''}`.trim(),
            title: `${item.company} — ${item.position}`,
            detail: item.description || (item.responsibilities || []).join(', '),
            status: item.current ? 'current' : 'past',
          }))),
          certificates: (data.certificates || []).map((item) => ({
            id: item._id,
            title: item.title,
            issuer: item.issuer,
            image: item.certificateImage || null,
            pdf: item.certificatePdf || null,
            verificationUrl: item.verificationUrl || null,
          })),
          resume: data.profile?.cvFile ? {
            available: true,
            publicPath: `${baseUrl}/api/resume/download`,
            filename: data.profile.cvFileName || 'Suhaib-Mustafe-CV.pdf',
            updatedAt: data.profile.cvUpdatedAt || null,
          } : { available: false, publicPath: null, filename: null, updatedAt: null },
        })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setContent(null)
        else setContent(null)
      })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [])

  const value = useMemo(() => content ? {
    ...content,
    loaded: true,
  } : {
    personal,
    projects: fallbackProjects,
    skillCategories: fallbackSkills,
    services: fallbackServices,
    journey: fallbackJourney,
    certificates: fallbackCertifications,
    resume: { available: false, publicPath: null, filename: null, updatedAt: null },
    loaded: false,
  }, [content])

  return <PublicContentContext.Provider value={value}>{children}</PublicContentContext.Provider>
}


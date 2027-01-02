import { environment } from '../src/config/environment.js'
import { connectDatabase, disconnectDatabase } from '../src/config/database.js'
import Profile from '../src/models/Profile.js'
import Project from '../src/models/Project.js'
import Skill from '../src/models/Skill.js'
import Service from '../src/models/Service.js'
import Education from '../src/models/Education.js'

async function seed() {
  await connectDatabase(environment.MONGODB_URI)

  await Profile.updateOne(
    {},
    { $setOnInsert: {
      fullName: 'Suhaib Mustafe Sh. Ismail',
      displayName: 'Suhaib Mustafe',
      professionalTitle: 'Software Developer & AI Automation',
      email: 'suhaybmustafe548@gmail.com',
      phone: '+252 63 7848443',
      location: 'Hargeisa, Somaliland',
      githubUrl: 'https://github.com/Suhaib-Mustafe',
      linkedinUrl: 'https://www.linkedin.com/in/suhayb-mustafe-179179385/',
      whatsappUrl: 'https://wa.me/252637848443',
      languages: ['Somali', 'English'],
    } },
    { upsert: true },
  )

  const projects = [
    {
      title: 'HabitFlow',
      slug: 'habitflow',
      category: 'Productivity & Habit Management',
      shortDescription: 'A full-stack productivity application for habits and daily tasks.',
      description: 'A full-stack productivity application that helps users build consistent habits, organize daily tasks, set priorities and understand their progress.',
      problem: 'People often struggle to maintain consistency when their goals, tasks and daily routines are managed across different tools.',
      solution: 'HabitFlow brings habit tracking, task management, priorities and progress analytics into one organized experience.',
      role: 'Full-Stack Developer',
      features: ['Habit Tracking', 'Task Management', 'Priority System', 'Interactive Calendar', 'Progress Analytics', 'AI Coach', 'Reminders'],
      technologies: ['React', 'Vite', 'JavaScript', 'Node.js', 'Express.js', 'PostgreSQL', 'Neon'],
      featured: true,
      visualType: 'phone',
      projectStatus: 'Published',
      published: true,
      displayOrder: 1,
    },
    {
      title: 'Daabaco',
      slug: 'daabaco',
      category: 'Online Printing & Order Management',
      shortDescription: 'A web platform for printing shops and document orders.',
      description: 'A web platform connecting customers with printing shops and helping them manage document printing orders online.',
      problem: 'Customers may need to visit multiple printing shops to find a suitable service, confirm prices and organize document printing.',
      solution: 'Daabaco provides a digital workflow for finding printing services, uploading documents, selecting printing options and managing orders.',
      role: 'Frontend Developer - Shop & Admin Modules',
      contributions: ['Shop Dashboard', 'Print Queue Management', 'Order Management', 'Completed Orders', 'Pricing Management', 'Shop Profile Management', 'Admin Dashboard', 'Payment Review', 'Shop Approval', 'User Management'],
      features: ['Shop discovery', 'Document upload', 'Printing options', 'Order management', 'Payment review'],
      technologies: ['React', 'JavaScript', 'CSS', 'React Context API'],
      featured: true,
      visualType: 'printer',
      projectStatus: 'Published',
      published: true,
      displayOrder: 2,
    },
    {
      title: 'Business AI Automation',
      slug: 'business-ai-automation',
      category: 'Artificial Intelligence & Workflow Automation',
      shortDescription: 'AI-powered workflows for repetitive business operations.',
      description: 'An ongoing project exploring how AI-powered workflows can help businesses reduce repetitive tasks, connect their tools and organize operations.',
      problem: 'Businesses often spend valuable time transferring information between systems and performing repetitive manual processes.',
      solution: 'Create connected automation workflows that process incoming information and assist with repetitive business operations.',
      role: 'AI Automation Developer',
      features: ['Incoming request handling', 'Data processing', 'Illustrative AI analysis', 'Automated action', 'Visual result state'],
      technologies: [],
      featured: true,
      visualType: 'network',
      projectStatus: 'In Development',
      published: false,
      displayOrder: 3,
    },
  ]

  for (const project of projects) {
    await Project.updateOne({ slug: project.slug }, { $setOnInsert: project }, { upsert: true })
  }

  const skillGroups = [
    ['Frontend', ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Next.js', 'Tailwind CSS', 'Bootstrap', 'Responsive Design', 'UI/UX Design']],
    ['Backend', ['Node.js', 'Express.js', 'Python', 'REST APIs', 'Authentication & Authorization', 'JWT', 'Socket.io']],
    ['Database', ['MongoDB', 'PostgreSQL', 'MySQL', 'Supabase', 'Firebase']],
    ['AI Automation', ['n8n', 'Make.com', 'Zapier', 'OpenAI API', 'AI Agents', 'Prompt Engineering', 'Webhooks', 'WhatsApp Automation', 'Workflow Automation']],
    ['Tools and Deployment', ['Git', 'GitHub', 'Docker', 'Vercel', 'Render', 'Railway', 'Postman', 'Figma', 'Linux']],
  ]

  let skillOrder = 1
  for (const [category, names] of skillGroups) {
    for (const name of names) {
      await Skill.updateOne(
        { name, category },
        { $setOnInsert: { name, category, displayOrder: skillOrder++, published: true } },
        { upsert: true },
      )
    }
  }

  const services = [
    ['Full-Stack Web Development', 'Responsive web applications built with modern frontend technologies, backend APIs and databases.'],
    ['AI Business Automation', 'AI-assisted workflows that connect business tools and reduce repetitive manual tasks.'],
    ['API Development & Integration', 'REST APIs and third-party integrations that allow applications and services to communicate.'],
    ['Database Design & Management', 'Structured data models and database solutions for web applications and business systems.'],
    ['Custom Software Solutions', 'Software designed around specific business requirements and everyday operational challenges.'],
  ]

  for (let index = 0; index < services.length; index += 1) {
    const [title, description] = services[index]
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    await Service.updateOne(
      { slug },
      { $setOnInsert: { title, slug, description, displayOrder: index + 1, published: true, visualType: 'none' } },
      { upsert: true },
    )
  }

  const education = [
    { institution: 'Noradin Schools', qualification: 'Secondary Education', startDate: new Date('2022-01-01'), endDate: new Date('2026-12-31'), status: 'past', displayOrder: 1 },
    { institution: 'Telesom Academy', qualification: 'Full-Stack Development Diploma', startDate: new Date('2026-09-01'), endDate: new Date('2027-01-31'), status: 'planned', displayOrder: 2 },
    { institution: 'Frantz Fanon University', qualification: 'Networking & Cybersecurity', startDate: new Date('2026-01-01'), endDate: new Date('2029-12-31'), status: 'planned', displayOrder: 3 },
  ]

  for (const item of education) {
    await Education.updateOne(
      { institution: item.institution, qualification: item.qualification },
      { $setOnInsert: { ...item, published: true } },
      { upsert: true },
    )
  }

  console.log('Seed completed. Existing records were preserved.')
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await disconnectDatabase()
  })

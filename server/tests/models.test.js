import test from 'node:test'
import assert from 'node:assert/strict'
import Project from '../src/models/Project.js'
import Skill from '../src/models/Skill.js'
import Education from '../src/models/Education.js'
import Certificate from '../src/models/Certificate.js'
import Message from '../src/models/Message.js'
import Profile from '../src/models/Profile.js'

test('project rejects invalid slug', async () => {
  const project = new Project({ title: 'Test', slug: 'Invalid Slug', category: 'Test' })
  const error = await project.validate().catch((detail) => detail)
  assert.ok(error?.errors.slug)
})

test('project defaults publication and visual values', () => {
  const project = new Project({ title: 'Test', slug: 'test', category: 'Test' })
  assert.equal(project.published, false)
  assert.equal(project.featured, false)
  assert.equal(project.visualType, 'none')
})

test('skill defaults to published', () => {
  const skill = new Skill({ name: 'React', category: 'Frontend' })
  assert.equal(skill.published, true)
})

test('education rejects end date before start date', async () => {
  const education = new Education({
    institution: 'Test',
    qualification: 'Test',
    startDate: new Date('2025-06-01'),
    endDate: new Date('2025-01-01'),
  })
  const error = await education.validate().catch((detail) => detail)
  assert.ok(error?.errors.endDate)
})

test('certificate rejects unconfirmed credential being published', async () => {
  const certificate = new Certificate({
    title: 'Test',
    issuer: 'Test',
    status: 'unconfirmed',
    published: true,
  })
  const error = await certificate.validate().catch((detail) => detail)
  assert.ok(error?.errors.published)
})

test('message rejects invalid email and short message', async () => {
  const message = new Message({
    name: 'Test',
    email: 'not-an-email',
    inquiryType: 'General Question',
    message: 'short',
  })
  const error = await message.validate().catch((detail) => detail)
  assert.ok(error?.errors.email)
  assert.ok(error?.errors.message)
})

test('message accepts frontend inquiry types', async () => {
  const message = new Message({
    name: 'Test',
    email: 'test@example.com',
    inquiryType: 'Project Inquiry',
    message: 'This is a valid message.',
  })
  await message.validate()
})

test('profile requires core fields', async () => {
  const profile = new Profile({})
  const error = await profile.validate().catch((detail) => detail)
  assert.ok(error?.errors.fullName)
  assert.ok(error?.errors.email)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { validateUploadFile } from '../src/validators/uploadValidator.js'

test('valid PNG signature passes image validation', () => {
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2])
  const error = validateUploadFile({
    buffer: png,
    size: png.length,
    mimetype: 'image/png',
    originalname: 'profile.png',
  }, 'profile')
  assert.equal(error, null)
})

test('PDF signature passes resume validation', () => {
  const pdf = Buffer.from('%PDF-1.7 test')
  const error = validateUploadFile({
    buffer: pdf,
    size: pdf.length,
    mimetype: 'application/pdf',
    originalname: 'resume.pdf',
  }, 'resume')
  assert.equal(error, null)
})

test('mismatched MIME and signature is rejected', () => {
  const error = validateUploadFile({
    buffer: Buffer.from('plain text'),
    size: 10,
    mimetype: 'image/png',
    originalname: 'image.png',
  }, 'profile')
  assert.ok(error)
})

test('oversized files are rejected', () => {
  const error = validateUploadFile({
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
    size: 5 * 1024 * 1024 + 1,
    mimetype: 'image/jpeg',
    originalname: 'image.jpg',
  }, 'profile')
  assert.equal(error, 'The uploaded file is too large.')
})

test('SVG uploads are rejected', () => {
  const error = validateUploadFile({
    buffer: Buffer.from('<svg></svg>'),
    size: 12,
    mimetype: 'image/svg+xml',
    originalname: 'image.svg',
  }, 'profile')
  assert.equal(error, 'Unsupported file type.')
})

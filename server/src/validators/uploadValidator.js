import path from 'node:path'

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

export function validateUploadFile(file, purpose) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    return 'The uploaded file is empty.'
  }

  const allowed = purpose === 'resume'
    ? new Set(['application/pdf'])
    : purpose === 'certificate'
      ? new Set(['application/pdf', ...imageTypes])
      : imageTypes

  if (!allowed.has(file.mimetype)) return 'Unsupported file type.'
  if (file.size > 5 * 1024 * 1024) return 'The uploaded file is too large.'

  const extension = path.extname(file.originalname || '').toLowerCase()
  const expectedExtension = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'application/pdf': '.pdf',
  }[file.mimetype]
  const alternateExtension = file.mimetype === 'image/jpeg' ? '.jpeg' : null
  if (extension !== expectedExtension && extension !== alternateExtension) return 'Invalid file extension.'

  if (file.mimetype === 'application/pdf') {
    if (file.buffer.subarray(0, 5).toString() !== '%PDF-') return 'Invalid PDF file.'
  } else if (file.mimetype === 'image/png') {
    if (!file.buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'Invalid PNG file.'
  } else if (file.mimetype === 'image/jpeg') {
    if (file.buffer[0] !== 0xff || file.buffer[1] !== 0xd8 || file.buffer.at(-2) !== 0xff || file.buffer.at(-1) !== 0xd9) return 'Invalid JPEG file.'
  } else if (file.mimetype === 'image/webp') {
    if (file.buffer.subarray(0, 4).toString() !== 'RIFF' || file.buffer.subarray(8, 12).toString() !== 'WEBP') return 'Invalid WebP file.'
  }
  return null
}

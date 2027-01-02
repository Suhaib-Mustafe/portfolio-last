import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { environment } from '../config/environment.js'
import { getSupabaseClient } from '../config/supabase.js'
import Media from '../models/Media.js'

const here = path.dirname(fileURLToPath(import.meta.url))
export const localUploadDirectory = path.resolve(here, '../../uploads')
export const localPrivateUploadDirectory = path.resolve(here, '../../private-uploads')

export function validateFileSignature(buffer, mimeType) {
  if (mimeType === 'application/pdf') return buffer.subarray(0, 5).toString() === '%PDF-'
  if (mimeType === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  if (mimeType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8
  if (mimeType === 'image/webp') return buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP'
  return false
}

function extensionFor(mimeType) {
  if (mimeType === 'application/pdf') return '.pdf'
  if (mimeType === 'image/png') return '.png'
  if (mimeType === 'image/webp') return '.webp'
  return '.jpg'
}

function buildObjectPath(purpose, ownerId, mimeType) {
  const id = ownerId ? String(ownerId) : randomUUID()
  if (purpose === 'profile') return `profiles/${randomUUID()}${extensionFor(mimeType)}`
  if (purpose === 'resume') return `resumes/${randomUUID()}${extensionFor(mimeType)}`
  if (purpose === 'certificate') return `certificates/${id}/${randomUUID()}`
  if (purpose === 'project') return `projects/${id}/${randomUUID()}`
  if (purpose === 'service') return `services/${randomUUID()}`
  return `media/${randomUUID()}`
}

async function validateImage(buffer, mimeType) {
  if (!mimeType.startsWith('image/')) return
  const metadata = await sharp(buffer).metadata()
  if (!metadata.width || !metadata.height) throw new Error('Invalid image dimensions.')
  if (metadata.width * metadata.height > 40_000_000) throw new Error('Image dimensions are too large.')
}

export async function storeUpload(file, purpose = 'media', ownerId = null) {
  if (!validateFileSignature(file.buffer, file.mimetype)) {
    const error = new Error('The file contents do not match the declared type.')
    error.statusCode = 422
    throw error
  }
  await validateImage(file.buffer, file.mimetype)

  if (environment.STORAGE_PROVIDER === 'supabase') {
    const supabase = getSupabaseClient()
    const isPrivate = purpose === 'resume' || purpose === 'certificate'
    const bucket = purpose === 'profile' || purpose === 'project' || purpose === 'service'
      ? environment.SUPABASE_IMAGES_BUCKET
      : purpose === 'resume'
        ? environment.SUPABASE_RESUMES_BUCKET
        : environment.SUPABASE_CERTIFICATES_BUCKET
    const basePath = buildObjectPath(purpose, ownerId, file.mimetype)
    const objectPath = `${basePath}${basePath.endsWith(extensionFor(file.mimetype)) ? '' : extensionFor(file.mimetype)}`
    const upload = await supabase.storage.from(bucket).upload(objectPath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
      cacheControl: '3600',
    })
    if (upload.error) {
      const error = new Error('Storage upload failed.')
      error.statusCode = upload.error.statusCode === '404' ? 404 : 503
      throw error
    }
    let url = null
    if (!isPrivate) {
      const publicData = supabase.storage.from(bucket).getPublicUrl(objectPath)
      url = publicData.data.publicUrl
    }
    const media = await Media.create({
      provider: 'supabase',
      bucket,
      path: objectPath,
      originalName: file.originalname || 'upload',
      contentType: file.mimetype,
      size: file.size,
      visibility: isPrivate ? 'private' : 'public',
      purpose,
      ownerId: ownerId || null,
    })
    return {
      id: String(media._id),
      provider: 'supabase',
      bucket,
      path: objectPath,
      url,
      contentType: file.mimetype,
      size: file.size,
      visibility: isPrivate ? 'private' : 'public',
      uploadedAt: media.createdAt.toISOString(),
    }
  }

  await fs.mkdir(localUploadDirectory, { recursive: true })
  const filename = `${purpose}-${randomUUID()}${extensionFor(file.mimetype)}`
  const isPrivate = purpose === 'resume' || purpose === 'certificate'
  const localDirectory = isPrivate ? localPrivateUploadDirectory : localUploadDirectory
  await fs.mkdir(localDirectory, { recursive: true })
  await fs.writeFile(path.join(localDirectory, filename), file.buffer, { mode: 0o600 })
  const media = await Media.create({
    provider: 'local',
    bucket: null,
    path: filename,
    originalName: file.originalname || 'upload',
    contentType: file.mimetype,
    size: file.size,
    visibility: isPrivate ? 'private' : 'public',
    purpose,
    ownerId: ownerId || null,
  })
  return {
    id: String(media._id),
    provider: 'local',
    path: filename,
    url: isPrivate ? null : `/uploads/${filename}`,
    contentType: file.mimetype,
    size: file.size,
    visibility: isPrivate ? 'private' : 'public',
    uploadedAt: media.createdAt.toISOString(),
  }
}

export async function createSignedUrl(media, expiresIn = environment.SUPABASE_SIGNED_URL_EXPIRY) {
  if (!media || media.provider !== 'supabase') return null
  const supabase = getSupabaseClient()
  const result = await supabase.storage.from(media.bucket).createSignedUrl(media.path, expiresIn)
  if (result.error) throw new Error('Unable to create a private file link.')
  return result.data.signedUrl
}

export async function deleteStoredMedia(media) {
  if (!media) return
  if (media.provider === 'supabase') {
    const supabase = getSupabaseClient()
    await supabase.storage.from(media.bucket).remove([media.path])
  } else if (media.provider === 'local') {
    const directory = media.visibility === 'private' ? localPrivateUploadDirectory : localUploadDirectory
    await fs.rm(path.join(directory, path.basename(media.path)), { force: true })
  }
  await Media.deleteOne({ _id: media._id })
}

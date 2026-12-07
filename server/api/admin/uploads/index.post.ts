import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { requireRole } from '../../../utils/auth'
import { isCloudinaryConfigured, uploadToCloudinary } from '../../../utils/cloudinary'

const ALLOWED_TYPES: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png'
}
const MAX_BYTES = 5 * 1024 * 1024

export default defineEventHandler(async (event) => {
  await requireRole(event, ['admin', 'catalog'])

  const parts = await readMultipartFormData(event)
  if (!parts || !parts.length) {
    throw createError({ statusCode: 400, statusMessage: 'No se recibió ningún archivo.' })
  }

  const filePart = parts.find((p) => p.name === 'file' && p.data)
  if (!filePart || !filePart.data) {
    throw createError({ statusCode: 400, statusMessage: 'Campo "file" requerido.' })
  }

  const mime = (filePart.type || '').toLowerCase()
  const ext = ALLOWED_TYPES[mime]
  if (!ext) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Formato no permitido. Usa únicamente WebP, JPEG o PNG.'
    })
  }

  if (filePart.data.byteLength > MAX_BYTES) {
    throw createError({
      statusCode: 400,
      statusMessage: 'La imagen supera el límite máximo de 5 MB.'
    })
  }

  const filename = `linoa-${randomUUID().slice(0, 10)}.${ext}`

  if (isCloudinaryConfigured()) {
    try {
      const uploaded = await uploadToCloudinary(filePart.data, mime, filename)
      return {
        id: uploaded.publicId,
        url: uploaded.url,
        width: uploaded.width,
        height: uploaded.height,
        size: uploaded.bytes ?? filePart.data.byteLength,
        mime,
        provider: 'cloudinary'
      }
    } catch (err: any) {
      throw createError({
        statusCode: 502,
        statusMessage: err?.message || 'Error al subir la imagen a Cloudinary.'
      })
    }
  }

  const uploadDir = resolve(process.cwd(), 'public', 'uploads')
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true })
  }

  writeFileSync(resolve(uploadDir, filename), filePart.data)

  return {
    id: `img-${randomUUID().slice(0, 8)}`,
    url: `/uploads/${filename}`,
    size: filePart.data.byteLength,
    mime,
    provider: 'local'
  }
})

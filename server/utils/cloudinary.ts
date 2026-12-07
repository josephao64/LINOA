import { createHash } from 'node:crypto'

export interface CloudinaryUploadResult {
  url: string
  publicId: string
  width?: number
  height?: number
  format?: string
  bytes?: number
}

export function isCloudinaryConfigured(): boolean {
  const config = useRuntimeConfig()
  return Boolean(
    config.cloudinaryCloudName &&
      config.cloudinaryApiKey &&
      config.cloudinaryApiSecret
  )
}

export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  return createHash('sha1')
    .update(`${sorted}${apiSecret}`)
    .digest('hex')
}

export async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  filenameHint: string
): Promise<CloudinaryUploadResult> {
  const config = useRuntimeConfig()
  const cloudName = config.cloudinaryCloudName
  const apiKey = config.cloudinaryApiKey
  const apiSecret = config.cloudinaryApiSecret
  const folder = config.cloudinaryFolder || 'linoa-studio'

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary no está configurado en el servidor.')
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp
  }
  const signature = signCloudinaryParams(paramsToSign, apiSecret)

  const form = new FormData()
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType })
  form.append('file', blob, filenameHint)
  form.append('api_key', apiKey)
  form.append('timestamp', String(timestamp))
  form.append('folder', folder)
  form.append('signature', signature)

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`
  const res = await fetch(endpoint, {
    method: 'POST',
    body: form
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Error al subir a Cloudinary (${res.status}): ${errText.slice(0, 200)}`)
  }

  const data = (await res.json()) as {
    secure_url: string
    public_id: string
    width?: number
    height?: number
    format?: string
    bytes?: number
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
    format: data.format,
    bytes: data.bytes
  }
}

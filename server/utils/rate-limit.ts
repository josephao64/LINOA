import type { H3Event } from 'h3'
import { createError, getRequestIP } from 'h3'

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

export function enforceRateLimit(
  event: H3Event,
  keyPrefix: string,
  maxRequests: number,
  windowMs: number
) {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = `${keyPrefix}:${ip}`
  const now = Date.now()
  const existing = buckets.get(key)

  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return
  }

  if (existing.count >= maxRequests) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Demasiadas solicitudes. Intenta nuevamente en unos momentos.'
    })
  }

  existing.count += 1
}

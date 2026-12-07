import { createHmac, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { createError, deleteCookie, getCookie, getHeader, setCookie } from 'h3'
import type { AuthUser, UserRole } from '#shared/domain/types'

const SESSION_COOKIE = 'linoa_admin_session'

/**
 * Cuentas locales de desarrollo/pruebas (solo activas cuando NUXT_DEV_AUTH_ENABLED=true
 * y NO hay proyecto Firebase configurado). Nunca se habilitan en producción real.
 */
const DEV_ACCOUNTS: Record<string, { password: string; user: AuthUser }> = {
  'admin@linoa.local': {
    password: 'linoa-dev-admin',
    user: {
      uid: 'dev-admin',
      email: 'admin@linoa.local',
      name: 'Administrador Local',
      role: 'admin',
      active: true
    }
  },
  'catalogo@linoa.local': {
    password: 'linoa-dev-catalog',
    user: {
      uid: 'dev-catalog',
      email: 'catalogo@linoa.local',
      name: 'Editor Catálogo',
      role: 'catalog',
      active: true
    }
  },
  'ventas@linoa.local': {
    password: 'linoa-dev-sales',
    user: {
      uid: 'dev-sales',
      email: 'ventas@linoa.local',
      name: 'Asesor Ventas',
      role: 'sales',
      active: true
    }
  },
  'auditor@linoa.local': {
    password: 'linoa-dev-auditor',
    user: {
      uid: 'dev-auditor',
      email: 'auditor@linoa.local',
      name: 'Auditor Lectura',
      role: 'auditor',
      active: true
    }
  }
}

function getSecret(): string {
  const config = useRuntimeConfig()
  return config.sessionSecret || 'linoa-dev-session-secret-change-in-production'
}

function signPayload(payloadB64: string): string {
  return createHmac('sha256', getSecret()).update(payloadB64).digest('base64url')
}

export function createSessionToken(user: AuthUser): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12 // 12 horas
  const payload = Buffer.from(JSON.stringify({ user, exp }), 'utf-8').toString('base64url')
  const sig = signPayload(payload)
  return `${payload}.${sig}`
}

export function verifySessionToken(token: string | undefined): AuthUser | null {
  if (!token || !token.includes('.')) return null
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = signPayload(payload)
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      user: AuthUser
      exp: number
    }
    if (!parsed.exp || Date.now() > parsed.exp || !parsed.user?.active) {
      return null
    }
    return parsed.user
  } catch {
    return null
  }
}

export function setAuthCookie(event: H3Event, user: AuthUser) {
  const token = createSessionToken(user)
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12
  })
}

export function clearAuthCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

export async function authenticateDevCredentials(
  email: string,
  password: string
): Promise<AuthUser | null> {
  const config = useRuntimeConfig()
  if (!config.devAuthEnabled || config.firebaseProjectId) {
    return null
  }
  const entry = DEV_ACCOUNTS[email.trim().toLowerCase()]
  if (!entry || entry.password !== password) return null
  return entry.user
}

import { getFirebaseAdminApp } from './firebase-admin'

export async function verifyFirebaseBearerToken(idToken: string): Promise<AuthUser | null> {
  const app = getFirebaseAdminApp()
  if (!app) return null
  try {
    const { getAuth } = await import('firebase-admin/auth')
    const decoded = await getAuth(app).verifyIdToken(idToken)
    const role = decoded.role as UserRole | undefined
    if (!role || !['admin', 'catalog', 'sales', 'auditor'].includes(role)) {
      return null
    }
    return {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || decoded.email || 'Usuario',
      role,
      active: true
    }
  } catch {
    return null
  }
}

export async function getSessionUser(event: H3Event): Promise<AuthUser | null> {
  const authHeader = getHeader(event, 'authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    const fbUser = await verifyFirebaseBearerToken(token)
    if (fbUser) return fbUser
  }
  const cookieToken = getCookie(event, SESSION_COOKIE)
  return verifySessionToken(cookieToken)
}

export async function requireRole(event: H3Event, allowedRoles: UserRole[]): Promise<AuthUser> {
  const user = await getSessionUser(event)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Autenticación requerida'
    })
  }
  if (!allowedRoles.includes(user.role)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'No tienes permisos para realizar esta acción'
    })
  }
  return user
}

export function maskPhone(phone?: string): string {
  if (!phone) return ''
  const clean = phone.replace(/\s+/g, '')
  if (clean.length <= 4) return '****'
  return `${'*'.repeat(Math.max(0, clean.length - 4))}${clean.slice(-4)}`
}

export function sanitizeDiff(obj: Record<string, unknown>): Record<string, unknown> {
  const sensitiveKeys = new Set(['password', 'token', 'secret', 'phone', 'email', 'privateKey'])
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (sensitiveKeys.has(key)) {
      out[key] = typeof value === 'string' && key === 'phone' ? maskPhone(value) : '[REDACTED]'
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = sanitizeDiff(value as Record<string, unknown>)
    } else {
      out[key] = value
    }
  }
  return out
}

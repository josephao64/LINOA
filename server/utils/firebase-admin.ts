import { cert, getApps, initializeApp, type App } from 'firebase-admin/app'

export function isFirebaseAdminConfigured(): boolean {
  const config = useRuntimeConfig()
  return Boolean(
    config.firebaseProjectId &&
      config.firebaseClientEmail &&
      config.firebasePrivateKey
  )
}

export function getFirebaseAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) return null
  const existing = getApps()[0]
  if (existing) return existing

  const config = useRuntimeConfig()
  return initializeApp({
    credential: cert({
      projectId: config.firebaseProjectId,
      clientEmail: config.firebaseClientEmail,
      privateKey: config.firebasePrivateKey.replace(/\\n/g, '\n')
    })
  })
}

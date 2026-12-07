import { z } from 'zod'
import {
  authenticateDevCredentials,
  setAuthCookie,
  verifyFirebaseBearerToken
} from '../../utils/auth'
import { enforceRateLimit } from '../../utils/rate-limit'

const sessionBodySchema = z.union([
  z.object({
    idToken: z.string().min(20)
  }),
  z.object({
    email: z.string().email(),
    password: z.string().min(4)
  })
])

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, 'auth', 20, 60_000)

  const body = await readBody(event)
  const parsed = sessionBodySchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Credenciales incompletas o inválidas'
    })
  }

  let user = null
  if ('idToken' in parsed.data) {
    user = await verifyFirebaseBearerToken(parsed.data.idToken)
  } else {
    user = await authenticateDevCredentials(parsed.data.email, parsed.data.password)
  }

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Credenciales incorrectas o usuario sin rol autorizado'
    })
  }

  setAuthCookie(event, user)
  return { user }
})

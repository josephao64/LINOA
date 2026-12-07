import { updateSettingsSchema } from '#shared/schemas'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  const actor = await requireRole(event, ['admin'])
  const body = await readBody(event)
  const parsed = updateSettingsSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Configuración inválida',
      data: parsed.error.flatten()
    })
  }
  const settings = await getRepository().updateSettings(parsed.data, actor)
  return { settings }
})

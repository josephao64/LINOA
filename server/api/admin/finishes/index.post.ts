import { upsertFinishSchema } from '#shared/schemas'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  const actor = await requireRole(event, ['admin', 'catalog'])
  const body = await readBody(event)
  const parsed = upsertFinishSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Datos de acabado inválidos',
      data: parsed.error.flatten()
    })
  }
  const finish = await getRepository().upsertFinish(parsed.data, actor)
  return { finish }
})

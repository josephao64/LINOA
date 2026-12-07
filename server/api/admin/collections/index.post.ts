import { upsertCollectionSchema } from '#shared/schemas'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  const actor = await requireRole(event, ['admin', 'catalog'])
  const body = await readBody(event)
  const parsed = upsertCollectionSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Datos de colección inválidos',
      data: parsed.error.flatten()
    })
  }
  const collection = await getRepository().upsertCollection(parsed.data, actor)
  return { collection }
})

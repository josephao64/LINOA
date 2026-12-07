import { upsertProductSchema } from '#shared/schemas'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  const actor = await requireRole(event, ['admin', 'catalog'])
  const body = await readBody(event)
  const parsed = upsertProductSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Datos de producto inválidos',
      data: parsed.error.flatten()
    })
  }
  const product = await getRepository().createProduct(parsed.data, actor)
  return { product }
})

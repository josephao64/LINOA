import { upsertProductSchema } from '#shared/schemas'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  const actor = await requireRole(event, ['admin', 'catalog'])
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID requerido' })
  }
  const body = await readBody(event)
  const parsed = upsertProductSchema.partial().safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Datos de actualización inválidos',
      data: parsed.error.flatten()
    })
  }
  const product = await getRepository().updateProduct(id, parsed.data, actor)
  return { product }
})

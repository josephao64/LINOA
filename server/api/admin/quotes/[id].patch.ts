import { updateQuoteSchema } from '#shared/schemas'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  const actor = await requireRole(event, ['admin', 'sales'])
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID de cotización requerido' })
  }
  const body = await readBody(event)
  const parsed = updateQuoteSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Datos de actualización inválidos',
      data: parsed.error.flatten()
    })
  }
  const quote = await getRepository().updateQuote(id, parsed.data, actor)
  return { quote }
})

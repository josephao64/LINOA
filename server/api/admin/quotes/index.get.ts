import type { QuoteStatus } from '#shared/domain/types'
import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['admin', 'sales', 'auditor'])
  const query = getQuery(event)
  const status = typeof query.status === 'string' && query.status ? (query.status as QuoteStatus) : undefined
  return {
    items: await getRepository().listQuotes(status)
  }
})

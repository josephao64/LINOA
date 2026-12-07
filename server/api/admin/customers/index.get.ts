import { requireRole } from '../../../utils/auth'
import { getRepository } from '../../../repositories/store'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['admin', 'sales'])
  return {
    items: await getRepository().listCustomers()
  }
})

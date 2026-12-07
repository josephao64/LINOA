import { getRepository } from '../../repositories/store'

export default defineEventHandler(async () => {
  return await getRepository().getSettings()
})

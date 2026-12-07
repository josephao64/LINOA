import { getRepository } from '../../repositories/store'

export default defineEventHandler(async () => {
  return {
    items: await getRepository().listCollections(false)
  }
})

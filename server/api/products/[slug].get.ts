import { getRepository } from '../../repositories/store'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug requerido' })
  }

  const repo = getRepository()
  const product = await repo.getProductBySlug(slug, true)
  if (!product) {
    throw createError({ statusCode: 404, statusMessage: 'Producto no encontrado' })
  }

  await repo.incrementProductView(product.id)

  const [allCollections, allFinishes, allProducts] = await Promise.all([
    repo.listCollections(false),
    repo.listFinishes(false),
    repo.listAllProducts()
  ])
  const collection = allCollections.find((c) => c.id === product.collectionId) || null
  const finishes = allFinishes.filter((f) => product.finishIds.includes(f.id))

  const related = allProducts
    .filter((p) => p.status === 'published' && p.id !== product.id)
    .sort((a, b) => Number(b.collectionId === product.collectionId) - Number(a.collectionId === product.collectionId))
    .slice(0, 3)

  return {
    product,
    collection,
    finishes,
    related
  }
})

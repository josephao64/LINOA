import { publicProductsQuerySchema } from '#shared/schemas'
import { getRepository } from '../../repositories/store'

export default defineEventHandler(async (event) => {
  const rawQuery = getQuery(event)
  const parsed = publicProductsQuerySchema.safeParse(rawQuery)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Parámetros de consulta inválidos',
      data: parsed.error.flatten()
    })
  }

  const q = parsed.data
  const repo = getRepository()
  const [finishes, collections, allProducts] = await Promise.all([
    repo.listFinishes(false),
    repo.listCollections(false),
    repo.listAllProducts()
  ])
  const finishById = new Map(finishes.map((f) => [f.id, f]))
  const collectionBySlug = new Map(collections.map((c) => [c.slug, c.id]))

  let items = allProducts.filter((p) => p.status === 'published')

  if (q.collection) {
    const colId = collectionBySlug.get(q.collection) || q.collection
    items = items.filter((p) => p.collectionId === colId)
  }

  if (q.featured === 'true') {
    items = items.filter((p) => p.featured)
  }

  if (q.q) {
    const needle = q.q.toLowerCase()
    items = items.filter((p) => {
      const hay = `${p.name} ${p.sku} ${p.description} ${p.tags.join(' ')}`.toLowerCase()
      return hay.includes(needle)
    })
  }

  if (q.finish) {
    const needle = q.finish.toLowerCase()
    items = items.filter((p) =>
      p.finishIds.some((fid) => {
        const f = finishById.get(fid)
        return fid.toLowerCase() === needle || f?.name.toLowerCase() === needle
      })
    )
  }

  if (q.availability) {
    items = items.filter((p) => p.availability === q.availability)
  }

  if (q.maxWidth) {
    items = items.filter(
      (p) => p.dimensionsCm.width !== null && p.dimensionsCm.width <= q.maxWidth!
    )
  }

  if (q.price === 'known') {
    items = items.filter((p) => p.priceMinor !== null)
  } else if (q.price === 'ask') {
    items = items.filter((p) => p.priceMinor === null)
  } else if (q.price === 'asc') {
    items = [...items].sort(
      (a, b) => (a.priceMinor ?? Number.MAX_SAFE_INTEGER) - (b.priceMinor ?? Number.MAX_SAFE_INTEGER)
    )
  } else if (q.price === 'desc') {
    items = [...items].sort((a, b) => (b.priceMinor ?? -1) - (a.priceMinor ?? -1))
  }

  const total = items.length
  const start = (q.page - 1) * q.limit
  const paged = items.slice(start, start + q.limit)

  return {
    items: paged,
    total,
    page: q.page,
    limit: q.limit,
    totalPages: Math.max(1, Math.ceil(total / q.limit))
  }
})

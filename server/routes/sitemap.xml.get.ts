import { getRepository } from '../repositories/store'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const base = (config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
  const repo = getRepository()
  const [collections, allProducts] = await Promise.all([
    repo.listCollections(false),
    repo.listAllProducts()
  ])
  const products = allProducts.filter((p) => p.status === 'published')

  const urls = [
    `${base}/`,
    `${base}/colecciones`,
    `${base}/cotizar-idea`,
    `${base}/nosotros`,
    `${base}/contacto`,
    ...collections.map((c) => `${base}/colecciones/${c.slug}`),
    ...products.map((p) => `${base}/producto/${p.slug}`)
  ]

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u}</loc></url>`),
    '</urlset>'
  ].join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return xml
})

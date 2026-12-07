import type { AvailabilityStatus, DimensionsCm, Product } from './types'

const gtqFormatter = new Intl.NumberFormat('es-GT', {
  style: 'currency',
  currency: 'GTQ',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

/**
 * Formatea un precio en centavos de GTQ.
 * Regla de negocio: null/undefined NUNCA se muestra como Q0; siempre "Consultar precio".
 */
export function formatPriceMinor(priceMinor: number | null | undefined): string {
  if (priceMinor === null || priceMinor === undefined || !Number.isFinite(priceMinor)) {
    return 'Consultar precio'
  }
  return gtqFormatter.format(priceMinor / 100)
}

export function formatAvailability(status: AvailabilityStatus): string {
  switch (status) {
    case 'disponible':
      return 'Disponible'
    case 'bajo_pedido':
      return 'Fabricación bajo pedido'
    case 'agotado':
      return 'Temporalmente agotado'
    case 'consultar':
    default:
      return 'Consultar disponibilidad'
  }
}

export function formatDimensions(dims: DimensionsCm): string {
  const { width, height, depth } = dims
  if (width == null && height == null && depth == null) {
    return 'Por confirmar'
  }
  const parts = [width, height, depth].map((v) => (v != null ? `${v}` : '—'))
  return `${parts.join(' × ')} cm`
}

export function isCustomDimensionRequest(
  requested: DimensionsCm,
  product: Pick<Product, 'dimensionsCm' | 'priceMinor'>
): boolean {
  if (product.priceMinor === null) return true
  const keys: (keyof DimensionsCm)[] = ['width', 'height', 'depth']
  return keys.some((k) => {
    const req = requested[k]
    const std = product.dimensionsCm[k]
    if (req == null && std == null) return false
    return req !== std
  })
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

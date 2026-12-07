import type { QuoteContact, QuoteItemInput, QuoteStatus } from './types'
import { formatPriceMinor } from './pricing'

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  nueva: 'Nueva',
  en_revision: 'En revisión',
  cotizada: 'Cotizada',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  cerrada: 'Cerrada'
}

export const ALLOWED_QUOTE_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  nueva: ['en_revision', 'cotizada', 'rechazada', 'cerrada'],
  en_revision: ['cotizada', 'aceptada', 'rechazada', 'cerrada'],
  cotizada: ['aceptada', 'rechazada', 'en_revision', 'cerrada'],
  aceptada: ['cerrada'],
  rechazada: ['cerrada', 'en_revision'],
  cerrada: []
}

export function canTransitionQuoteStatus(from: QuoteStatus, to: QuoteStatus): boolean {
  if (from === to) return true
  return ALLOWED_QUOTE_TRANSITIONS[from].includes(to)
}

export function calculateKnownSubtotal(
  items: Pick<QuoteItemInput, 'unitPriceMinor' | 'quantity' | 'isSpecialRequest'>[]
): { subtotalMinor: number | null; hasUnpricedItems: boolean } {
  if (!items.length) {
    return { subtotalMinor: null, hasUnpricedItems: false }
  }
  let total = 0
  let hasUnpricedItems = false
  for (const item of items) {
    if (item.unitPriceMinor === null || item.isSpecialRequest) {
      hasUnpricedItems = true
    } else {
      total += item.unitPriceMinor * item.quantity
    }
  }
  return {
    subtotalMinor: hasUnpricedItems ? null : total,
    hasUnpricedItems
  }
}

export function buildQuoteMessage(
  items: QuoteItemInput[],
  contact: Partial<QuoteContact> = {},
  publicCode?: string
): string {
  const lines: string[] = [
    publicCode
      ? `Hola, LINOA Studio. Solicitud de cotización ${publicCode}:`
      : 'Hola, LINOA Studio. Me gustaría solicitar una cotización:'
  ]

  items.forEach((it, index) => {
    const dims = [it.dimensionsCm.width, it.dimensionsCm.height, it.dimensionsCm.depth]
      .map((v) => (v != null ? `${v} cm` : 'Por definir'))
      .join(' × ')
    const priceNote =
      it.isSpecialRequest || it.unitPriceMinor === null
        ? 'Sujeto a cotización'
        : formatPriceMinor(it.unitPriceMinor)

    const itemLines = [
      `${index + 1}. ${it.nameSnapshot} (${it.skuSnapshot}) × ${it.quantity}`,
      `   Medidas (ancho × alto × fondo): ${dims}`,
      `   Acabado: ${it.finish || 'Por confirmar'}`,
      `   Referencia de precio: ${priceNote}`
    ]
    if (it.shelfSide) {
      itemLines.push(`   Entrepaños: ${it.shelfSide}`)
    }
    if (it.notes) {
      itemLines.push(`   Observaciones: ${it.notes}`)
    }
    lines.push(itemLines.join('\n'))
  })

  const contactLines: string[] = []
  if (contact.name) contactLines.push(`Nombre: ${contact.name}`)
  if (contact.phone) contactLines.push(`Teléfono: ${contact.phone}`)
  if (contact.email) contactLines.push(`Correo: ${contact.email}`)
  if (contact.municipality) contactLines.push(`Lugar de entrega: ${contact.municipality}`)
  if (contact.notes) contactLines.push(`Comentarios: ${contact.notes}`)

  if (contactLines.length) {
    lines.push(contactLines.join('\n'))
  }

  return lines.join('\n\n')
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string | null {
  const clean = (phone || '').replace(/\D/g, '')
  if (!clean || clean.length < 10) return null
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`
}

export function buildCartItemKey(item: {
  productId: string
  finish: string
  dimensionsCm: { width: number | null; height: number | null; depth: number | null }
  shelfSide?: string
  notes?: string
}): string {
  return [
    item.productId,
    item.finish.trim().toLowerCase(),
    item.dimensionsCm.width ?? 'x',
    item.dimensionsCm.height ?? 'x',
    item.dimensionsCm.depth ?? 'x',
    (item.shelfSide || '').toLowerCase(),
    (item.notes || '').trim().toLowerCase()
  ].join('|')
}

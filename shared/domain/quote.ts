import type { QuoteContact, QuoteItemInput, QuoteRequestType, QuoteStatus } from './types'
import { formatPriceMinor } from './pricing'

export const DEFAULT_WHATSAPP_PHONE = '50252304656'
export const DEFAULT_WHATSAPP_DISPLAY = '+502 5230-4656'

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  nueva: 'Nueva',
  en_revision: 'En revisión',
  cotizada: 'Cotizada',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  cerrada: 'Cerrada'
}

export const QUOTE_REQUEST_TYPE_LABELS: Record<QuoteRequestType, string> = {
  pedido_estandar: 'Pedido de mueble estándar',
  medidas_diferentes: 'Cotización con medidas diferentes',
  idea_propia: 'Cotización de idea propia'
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

export function getRequestTypeLabel(type?: QuoteRequestType): string {
  return QUOTE_REQUEST_TYPE_LABELS[type || 'pedido_estandar']
}

export function buildQuoteMessage(
  items: QuoteItemInput[],
  contact: Partial<QuoteContact> = {},
  publicCode?: string
): string {
  const types = new Set(items.map((it) => it.requestType || (it.isSpecialRequest ? 'medidas_diferentes' : 'pedido_estandar')))

  let header: string
  if (types.size === 1 && types.has('pedido_estandar')) {
    header = publicCode
      ? `Hola, LINOA Studio. Quiero realizar un PEDIDO de mueble estándar (${publicCode}):`
      : 'Hola, LINOA Studio. Quiero realizar un PEDIDO de mueble ya hecho:'
  } else if (types.size === 1 && types.has('idea_propia')) {
    header = publicCode
      ? `Hola, LINOA Studio. Quiero cotizar mi PROPIA IDEA de mueble (${publicCode}):`
      : 'Hola, LINOA Studio. Quiero cotizar mi PROPIA IDEA de mueble:'
  } else if (types.size === 1 && types.has('medidas_diferentes')) {
    header = publicCode
      ? `Hola, LINOA Studio. Quiero cotizar un mueble con MEDIDAS DIFERENTES (${publicCode}):`
      : 'Hola, LINOA Studio. Quiero cotizar un mueble del catálogo con MEDIDAS DIFERENTES:'
  } else {
    header = publicCode
      ? `Hola, LINOA Studio. Envío mi solicitud de pedido y cotización (${publicCode}):`
      : 'Hola, LINOA Studio. Me gustaría solicitar un pedido / cotización:'
  }

  const lines: string[] = [header]

  items.forEach((it, index) => {
    const reqType = it.requestType || (it.isSpecialRequest ? 'medidas_diferentes' : 'pedido_estandar')
    const hasAnyDim =
      it.dimensionsCm.width != null || it.dimensionsCm.height != null || it.dimensionsCm.depth != null
    const dims = hasAnyDim
      ? [it.dimensionsCm.width, it.dimensionsCm.height, it.dimensionsCm.depth]
          .map((v) => (v != null ? `${v} cm` : 'Por definir'))
          .join(' × ')
      : reqType === 'pedido_estandar'
        ? 'Medidas estándar del modelo'
        : 'Por definir'

    const priceNote =
      it.isSpecialRequest || reqType !== 'pedido_estandar' || it.unitPriceMinor === null
        ? reqType === 'pedido_estandar' && it.unitPriceMinor === null
          ? 'Consultar precio'
          : 'Sujeto a cotización'
        : formatPriceMinor(it.unitPriceMinor)

    const itemLines = [
      `${index + 1}. [${getRequestTypeLabel(reqType)}] ${it.nameSnapshot} (${it.skuSnapshot}) × ${it.quantity}`
    ]
    if (it.furnitureType) {
      itemLines.push(`   Tipo de mueble: ${it.furnitureType}`)
    }
    itemLines.push(`   Medidas (ancho × alto × fondo): ${dims}`)
    itemLines.push(`   Acabado: ${it.finish || 'Por confirmar'}`)
    itemLines.push(`   Referencia de precio: ${priceNote}`)
    if (it.shelfSide) {
      itemLines.push(`   Entrepaños: ${it.shelfSide}`)
    }
    if (it.notes) {
      itemLines.push(`   Detalle / observaciones: ${it.notes}`)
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

export function formatWhatsAppDisplay(phone: string | null | undefined): string {
  const clean = (phone || '').replace(/\D/g, '')
  if (clean.length === 11 && clean.startsWith('502')) {
    return `+502 ${clean.slice(3, 7)}-${clean.slice(7)}`
  }
  return clean ? `+${clean}` : ''
}

export function buildCartItemKey(item: {
  productId: string
  requestType?: QuoteRequestType
  furnitureType?: string
  finish: string
  dimensionsCm: { width: number | null; height: number | null; depth: number | null }
  shelfSide?: string
  notes?: string
}): string {
  return [
    item.productId,
    item.requestType || 'pedido_estandar',
    (item.furnitureType || '').trim().toLowerCase(),
    item.finish.trim().toLowerCase(),
    item.dimensionsCm.width ?? 'x',
    item.dimensionsCm.height ?? 'x',
    item.dimensionsCm.depth ?? 'x',
    (item.shelfSide || '').toLowerCase(),
    (item.notes || '').trim().toLowerCase()
  ].join('|')
}

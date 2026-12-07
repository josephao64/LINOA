import { describe, expect, it } from 'vitest'
import { formatPriceMinor, isCustomDimensionRequest, slugify } from '#shared/domain/pricing'
import {
  buildCartItemKey,
  buildQuoteMessage,
  buildWhatsAppUrl,
  calculateKnownSubtotal,
  canTransitionQuoteStatus
} from '#shared/domain/quote'
import { createQuoteSchema, upsertProductSchema } from '#shared/schemas'
import { signCloudinaryParams } from '../../server/utils/cloudinary'

describe('Reglas de precios y formato GTQ', () => {
  it('nunca muestra Q0 cuando el precio es null o undefined', () => {
    expect(formatPriceMinor(null)).toBe('Consultar precio')
    expect(formatPriceMinor(undefined)).toBe('Consultar precio')
    expect(formatPriceMinor(null)).not.toContain('0')
  })

  it('formatea centavos de GTQ correctamente', () => {
    const formatted = formatPriceMinor(145000)
    expect(formatted).toContain('1,450.00')
  })

  it('detecta solicitudes con medidas personalizadas como sujeto a cotización', () => {
    expect(
      isCustomDimensionRequest(
        { width: 120, height: 75, depth: 60 },
        { dimensionsCm: { width: null, height: null, depth: null }, priceMinor: 120000 }
      )
    ).toBe(true)

    expect(
      isCustomDimensionRequest(
        { width: 120, height: 75, depth: 60 },
        { dimensionsCm: { width: 120, height: 75, depth: 60 }, priceMinor: 120000 }
      )
    ).toBe(false)
  })

  it('genera slugs limpios sin acentos', () => {
    expect(slugify('Tocador Iluminación Cálida 2026')).toBe('tocador-iluminacion-calida-2026')
  })
})

describe('Cotizaciones, subtotal, transiciones y WhatsApp', () => {
  it('no mezcla precios conocidos con artículos sin precio en el subtotal', () => {
    const mixed = calculateKnownSubtotal([
      { unitPriceMinor: 100000, quantity: 1, isSpecialRequest: false },
      { unitPriceMinor: null, quantity: 1, isSpecialRequest: true }
    ])
    expect(mixed.subtotalMinor).toBeNull()
    expect(mixed.hasUnpricedItems).toBe(true)

    const known = calculateKnownSubtotal([
      { unitPriceMinor: 100000, quantity: 2, isSpecialRequest: false },
      { unitPriceMinor: 50000, quantity: 1, isSpecialRequest: false }
    ])
    expect(known.subtotalMinor).toBe(250000)
    expect(known.hasUnpricedItems).toBe(false)
  })

  it('valida transiciones permitidas del estado de cotización', () => {
    expect(canTransitionQuoteStatus('nueva', 'en_revision')).toBe(true)
    expect(canTransitionQuoteStatus('nueva', 'cotizada')).toBe(true)
    expect(canTransitionQuoteStatus('cerrada', 'nueva')).toBe(false)
    expect(canTransitionQuoteStatus('aceptada', 'cerrada')).toBe(true)
  })

  it('construye enlace WhatsApp solo si hay teléfono válido configurado', () => {
    expect(buildWhatsAppUrl('', 'Hola')).toBeNull()
    const url = buildWhatsAppUrl('50255551234', 'Hola LINOA')
    expect(url).toBe('https://wa.me/50255551234?text=Hola%20LINOA')
  })

  it('agrupa configuraciones idénticas con la misma clave de cesta', () => {
    const k1 = buildCartItemKey({
      productId: 'p1',
      finish: 'Blanco',
      dimensionsCm: { width: 120, height: 75, depth: 60 },
      shelfSide: 'Derecha',
      notes: 'Sin perforación'
    })
    const k2 = buildCartItemKey({
      productId: 'p1',
      finish: 'blanco',
      dimensionsCm: { width: 120, height: 75, depth: 60 },
      shelfSide: 'derecha',
      notes: 'sin perforación'
    })
    expect(k1).toBe(k2)
  })

  it('incluye código público en el mensaje de cotización', () => {
    const msg = buildQuoteMessage(
      [
        {
          productId: 'p1',
          skuSnapshot: 'DEMO-001',
          nameSnapshot: 'Escritorio Demo',
          finish: 'Blanco',
          dimensionsCm: { width: 120, height: 75, depth: 60 },
          quantity: 1,
          unitPriceMinor: null,
          isSpecialRequest: true
        }
      ],
      { name: 'Ana', municipality: 'Jalapa' },
      'LIN-2026-0001'
    )
    expect(msg).toContain('LIN-2026-0001')
    expect(msg).toContain('Sujeto a cotización')
  })
})

describe('Validaciones Zod compartidas', () => {
  it('rechaza cotización sin consentimiento de privacidad', () => {
    const res = createQuoteSchema.safeParse({
      idempotencyKey: 'key-12345678',
      consentAccepted: false,
      contact: { name: 'Ana', phone: '50255551234', municipality: 'Jalapa' },
      items: [
        {
          productId: 'p1',
          skuSnapshot: 'DEMO-001',
          nameSnapshot: 'Escritorio',
          finish: 'Blanco',
          dimensionsCm: { width: 120, height: 75, depth: 60 },
          quantity: 1,
          unitPriceMinor: null
        }
      ]
    })
    expect(res.success).toBe(false)
  })

  it('rechaza producto con precio negativo', () => {
    const res = upsertProductSchema.safeParse({
      sku: 'TEST-01',
      name: 'Mueble Test',
      collectionId: 'work',
      description: 'Descripción suficientemente larga para validación.',
      dimensionsCm: { width: 100, height: 75, depth: 50 },
      images: [{ id: '1', url: '/images/work.webp', alt: 'Foto' }],
      priceMinor: -100
    })
    expect(res.success).toBe(false)
  })
})

describe('Firma de Cloudinary', () => {
  it('genera firma SHA-1 ordenada correctamente según especificación de Cloudinary', () => {
    const sig = signCloudinaryParams({ timestamp: 1700000000, folder: 'linoa-studio' }, 'my-secret')
    expect(sig).toMatch(/^[0-9a-f]{40}$/)
    const sig2 = signCloudinaryParams({ folder: 'linoa-studio', timestamp: 1700000000 }, 'my-secret')
    expect(sig).toBe(sig2)
  })
})

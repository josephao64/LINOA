import { z } from 'zod'

export const dimensionsSchema = z.object({
  width: z.number().positive('El ancho debe ser mayor a 0').max(500, 'Máximo 500 cm').nullable(),
  height: z.number().positive('El alto debe ser mayor a 0').max(500, 'Máximo 500 cm').nullable(),
  depth: z.number().positive('El fondo debe ser mayor a 0').max(500, 'Máximo 500 cm').nullable()
})

export const quoteItemSchema = z.object({
  productId: z.string().min(1),
  skuSnapshot: z.string().min(1).max(60),
  nameSnapshot: z.string().min(1).max(160),
  requestType: z
    .enum(['pedido_estandar', 'medidas_diferentes', 'idea_propia'])
    .optional()
    .default('pedido_estandar'),
  furnitureType: z.string().trim().max(80).optional().default(''),
  imageUrl: z.string().max(500).optional(),
  finish: z.string().max(80).default('Por confirmar'),
  dimensionsCm: dimensionsSchema,
  shelfSide: z.enum(['Derecha', 'Izquierda', '']).optional().default(''),
  quantity: z.number().int('La cantidad debe ser entera').min(1, 'Mínimo 1').max(99, 'Máximo 99'),
  notes: z.string().max(1000).optional().default(''),
  unitPriceMinor: z.number().int().nonnegative().nullable(),
  isSpecialRequest: z.boolean().optional().default(false)
})

export const createQuoteSchema = z.object({
  idempotencyKey: z.string().min(8).max(128),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Debes aceptar el aviso de privacidad para enviar tu solicitud.' })
  }),
  contact: z
    .object({
      name: z.string().trim().min(2, 'Ingresa tu nombre').max(120),
      phone: z.string().trim().max(30).optional().default(''),
      email: z.string().trim().email('Correo no válido').or(z.literal('')).optional().default(''),
      municipality: z.string().trim().min(2, 'Indica el municipio o lugar de entrega').max(120),
      notes: z.string().trim().max(1000).optional().default('')
    })
    .refine((c) => Boolean(c.phone || c.email), {
      message: 'Indica al menos un teléfono o correo de contacto.',
      path: ['phone']
    }),
  items: z.array(quoteItemSchema).min(1, 'Agrega al menos un mueble a tu cotización').max(30)
})

export const updateQuoteSchema = z.object({
  status: z.enum(['nueva', 'en_revision', 'cotizada', 'aceptada', 'rechazada', 'cerrada']).optional(),
  finalAmountMinor: z.number().int().nonnegative().nullable().optional(),
  assignedTo: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(1500).optional(),
  historyNote: z.string().trim().max(500).optional()
})

export const productImageSchema = z.object({
  id: z.string().min(1),
  url: z
    .string()
    .min(1)
    .refine(
      (u) => u.startsWith('/images/') || u.startsWith('/uploads/') || /^https:\/\/[^\s]+$/.test(u),
      'URL de imagen no permitida'
    ),
  alt: z.string().min(1).max(200),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  sortOrder: z.number().int().nonnegative().default(0),
  approved: z.boolean().default(true),
  conceptual: z.boolean().optional()
})

export const upsertProductSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, 'SKU requerido')
    .max(40)
    .regex(/^[A-Z0-9-]+$/i, 'El SKU solo puede contener letras, números y guiones'),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'El slug debe ser minúsculas con guiones')
    .optional(),
  name: z.string().trim().min(2, 'Nombre requerido').max(140),
  collectionId: z.string().min(1, 'Selecciona una colección'),
  description: z.string().trim().min(10, 'Agrega una descripción clara').max(1500),
  material: z.string().trim().min(2).max(80).default('Melamina'),
  thicknessMm: z.number().positive().max(100).nullable().default(null),
  dimensionsCm: dimensionsSchema,
  images: z.array(productImageSchema).min(1, 'Agrega al menos una imagen'),
  finishIds: z.array(z.string()).default([]),
  customizationRules: z
    .object({
      enabled: z.boolean().default(true),
      allowShelfSide: z.boolean().default(true),
      limits: z
        .object({
          minWidthCm: z.number().positive().optional(),
          maxWidthCm: z.number().positive().optional(),
          minHeightCm: z.number().positive().optional(),
          maxHeightCm: z.number().positive().optional(),
          minDepthCm: z.number().positive().optional(),
          maxDepthCm: z.number().positive().optional(),
          stepCm: z.number().positive().optional()
        })
        .nullable()
        .default(null)
    })
    .default({ enabled: true, allowShelfSide: true, limits: null }),
  priceMinor: z.number().int().nonnegative('El precio no puede ser negativo').nullable(),
  availability: z.enum(['consultar', 'bajo_pedido', 'disponible', 'agotado']).default('consultar'),
  stockQty: z.number().int().nonnegative().nullable().default(null),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  featured: z.boolean().default(false),
  isDemo: z.boolean().default(false)
})

export const upsertCollectionSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).default(''),
  coverImage: z
    .string()
    .refine(
      (u) => u.startsWith('/images/') || u.startsWith('/uploads/') || /^https:\/\/[^\s]+$/.test(u),
      'Imagen de portada no válida'
    ),
  sortOrder: z.number().int().nonnegative().default(0),
  active: z.boolean().default(true)
})

export const upsertFinishSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(60),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color HEX inválido (ej. #F5F3EE)'),
  active: z.boolean().default(true)
})

export const updateSettingsSchema = z.object({
  whatsappPhone: z
    .string()
    .trim()
    .regex(/^$|^502\d{8}$|^\d{10,15}$/, 'Usa formato internacional sin + (ej. 50255551234)')
    .optional(),
  email: z.string().trim().email('Correo inválido').or(z.literal('')).optional(),
  instagramUrl: z.string().trim().url().startsWith('https://').or(z.literal('')).optional(),
  facebookUrl: z.string().trim().url().startsWith('https://').or(z.literal('')).optional(),
  locationLabel: z.string().trim().min(2).max(120).optional(),
  heroTitle: z.string().trim().min(3).max(120).optional(),
  heroIntro: z.string().trim().min(10).max(400).optional(),
  deliveryConditions: z.string().trim().min(5).max(600).optional(),
  policiesStatus: z.enum(['draft', 'approved']).optional()
})

export const publicProductsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  collection: z.string().trim().max(60).optional(),
  finish: z.string().trim().max(60).optional(),
  price: z.enum(['', 'known', 'ask', 'asc', 'desc']).optional().default(''),
  availability: z.enum(['', 'consultar', 'bajo_pedido', 'disponible', 'agotado']).optional().default(''),
  maxWidth: z.coerce.number().positive().max(500).optional(),
  featured: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12)
})

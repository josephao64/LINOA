export type ProductStatus = 'draft' | 'published' | 'archived'

export type AvailabilityStatus =
  | 'consultar'
  | 'bajo_pedido'
  | 'disponible'
  | 'agotado'

export type QuoteStatus =
  | 'nueva'
  | 'en_revision'
  | 'cotizada'
  | 'aceptada'
  | 'rechazada'
  | 'cerrada'

export type QuoteRequestType =
  | 'pedido_estandar'
  | 'medidas_diferentes'
  | 'idea_propia'

export type UserRole = 'admin' | 'catalog' | 'sales' | 'auditor'

export interface DimensionsCm {
  width: number | null
  height: number | null
  depth: number | null
}

export interface CustomizationLimits {
  minWidthCm?: number
  maxWidthCm?: number
  minHeightCm?: number
  maxHeightCm?: number
  minDepthCm?: number
  maxDepthCm?: number
  stepCm?: number
}

export interface CustomizationRules {
  enabled: boolean
  allowShelfSide: boolean
  limits: CustomizationLimits | null
}

export interface ProductImage {
  id: string
  url: string
  alt: string
  width?: number
  height?: number
  sortOrder: number
  approved: boolean
  conceptual?: boolean
}

export interface Collection {
  id: string
  slug: string
  name: string
  subtitle: string
  description: string
  coverImage: string
  sortOrder: number
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface Finish {
  id: string
  name: string
  colorHex: string
  textureUrl?: string | null
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  sku: string
  slug: string
  name: string
  collectionId: string
  description: string
  material: string
  thicknessMm: number | null
  dimensionsCm: DimensionsCm
  images: ProductImage[]
  finishIds: string[]
  customizationRules: CustomizationRules
  /** Precio en centavos de GTQ. null = "Consultar precio" (nunca mostrar Q0) */
  priceMinor: number | null
  availability: AvailabilityStatus
  stockQty: number | null
  tags: string[]
  status: ProductStatus
  featured: boolean
  isDemo: boolean
  viewsCount: number
  createdAt: string
  updatedAt: string
}

export interface QuoteItemInput {
  productId: string
  skuSnapshot: string
  nameSnapshot: string
  requestType?: QuoteRequestType
  furnitureType?: string
  imageUrl?: string
  finish: string
  dimensionsCm: DimensionsCm
  shelfSide?: 'Derecha' | 'Izquierda' | ''
  quantity: number
  notes?: string
  /** Precio unitario en centavos al momento de cotizar, o null si sujeto a cotización */
  unitPriceMinor: number | null
  isSpecialRequest?: boolean
}

export interface QuoteContact {
  name: string
  phone?: string
  email?: string
  municipality: string
  notes?: string
}

export interface QuoteHistoryEntry {
  status: QuoteStatus
  actorId: string
  actorName: string
  timestamp: string
  note?: string
}

export interface Quote {
  id: string
  publicCode: string
  customerId: string
  contactSnapshot: QuoteContact
  items: QuoteItemInput[]
  status: QuoteStatus
  finalAmountMinor: number | null
  currency: 'GTQ'
  assignedTo: string | null
  notes: string
  consentAt: string
  idempotencyKey: string
  history: QuoteHistoryEntry[]
  createdAt: string
  updatedAt: string
}

export interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  municipality: string
  consentAt: string
  quotesCount: number
  createdAt: string
  updatedAt: string
}

export interface PublicSettings {
  whatsappPhone: string
  email: string
  instagramUrl: string
  facebookUrl: string
  locationLabel: string
  heroTitle: string
  heroIntro: string
  deliveryConditions: string
  currency: 'GTQ'
  policiesStatus: 'draft' | 'approved'
}

export interface AuditLog {
  id: string
  actorId: string
  actorRole: UserRole
  action: string
  entity: string
  entityId: string
  timestamp: string
  sanitizedDiff: Record<string, unknown>
}

export interface AuthUser {
  uid: string
  email: string
  name: string
  role: UserRole
  active: boolean
}

export interface CartItem {
  key: string
  productId: string
  slug: string
  sku: string
  name: string
  requestType: QuoteRequestType
  furnitureType?: string
  imageUrl: string
  finish: string
  dimensionsCm: DimensionsCm
  shelfSide: 'Derecha' | 'Izquierda' | ''
  quantity: number
  notes: string
  unitPriceMinor: number | null
  isSpecialRequest: boolean
}

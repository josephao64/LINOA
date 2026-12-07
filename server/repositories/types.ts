import type {
  AuditLog,
  AuthUser,
  Collection,
  Customer,
  Finish,
  Product,
  PublicSettings,
  Quote,
  QuoteStatus
} from '#shared/domain/types'

export interface DashboardStats {
  totalProducts: number
  publishedProducts: number
  draftProducts: number
  totalQuotes: number
  newQuotes: number
  totalCustomers: number
  totalViews: number
  funnel: Record<QuoteStatus, number>
  topProducts: {
    id: string
    name: string
    sku: string
    viewsCount: number
    status: string
  }[]
}

export interface LinoaRepository {
  listCollections(includeInactive?: boolean): Promise<Collection[]>
  upsertCollection(
    input: Omit<Collection, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    actor: AuthUser
  ): Promise<Collection>

  listFinishes(includeInactive?: boolean): Promise<Finish[]>
  upsertFinish(
    input: { id?: string; name: string; colorHex: string; active: boolean },
    actor: AuthUser
  ): Promise<Finish>

  listAllProducts(): Promise<Product[]>
  getProductBySlug(slug: string, onlyPublished?: boolean): Promise<Product | null>
  getProductById(id: string): Promise<Product | null>
  incrementProductView(productId: string): Promise<void>
  createProduct(
    input: Omit<Product, 'id' | 'viewsCount' | 'createdAt' | 'updatedAt' | 'slug'> & {
      slug?: string
    },
    actor: AuthUser
  ): Promise<Product>
  updateProduct(
    id: string,
    input: Partial<Omit<Product, 'id' | 'viewsCount' | 'createdAt' | 'updatedAt'>>,
    actor: AuthUser
  ): Promise<Product>

  createQuote(input: {
    idempotencyKey: string
    contact: Quote['contactSnapshot']
    items: Quote['items']
  }): Promise<{ quote: Quote; deduplicated: boolean }>
  listQuotes(statusFilter?: QuoteStatus): Promise<Quote[]>
  updateQuote(
    id: string,
    patch: {
      status?: QuoteStatus
      finalAmountMinor?: number | null
      assignedTo?: string | null
      notes?: string
      historyNote?: string
    },
    actor: AuthUser
  ): Promise<Quote>

  listCustomers(): Promise<Customer[]>
  getSettings(): Promise<PublicSettings>
  updateSettings(patch: Partial<PublicSettings>, actor: AuthUser): Promise<PublicSettings>
  listAuditLogs(): Promise<AuditLog[]>
  getDashboardStats(): Promise<DashboardStats>
}

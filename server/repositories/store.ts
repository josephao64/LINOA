import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createError } from 'h3'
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
import { slugify } from '#shared/domain/pricing'
import { canTransitionQuoteStatus } from '#shared/domain/quote'
import { createDemoSeed, type LinoaDatabase } from '../data/demo-seed'
import { sanitizeDiff } from '../utils/auth'
import { isFirebaseAdminConfigured } from '../utils/firebase-admin'
import { FirestoreLinoaRepository } from './firestore'
import type { DashboardStats, LinoaRepository } from './types'

class LocalLinoaRepository implements LinoaRepository {
  private filePath: string
  private cache: LinoaDatabase | null = null

  constructor(filePath: string) {
    this.filePath = filePath
  }

  private load(): LinoaDatabase {
    if (this.cache) return this.cache
    if (existsSync(this.filePath)) {
      try {
        const raw = readFileSync(this.filePath, 'utf-8')
        this.cache = JSON.parse(raw) as LinoaDatabase
        return this.cache
      } catch {
        // Fallback to clean demo seed if corrupted
      }
    }
    this.cache = createDemoSeed()
    this.save()
    return this.cache
  }

  private save() {
    if (!this.cache) return
    const dir = dirname(this.filePath)
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true })
    }
    writeFileSync(this.filePath, JSON.stringify(this.cache, null, 2), 'utf-8')
  }

  private recordAudit(
    actor: AuthUser,
    action: string,
    entity: string,
    entityId: string,
    diff: Record<string, unknown>
  ) {
    const db = this.load()
    const log: AuditLog = {
      id: `aud-${randomUUID().slice(0, 8)}`,
      actorId: actor.uid,
      actorRole: actor.role,
      action,
      entity,
      entityId,
      timestamp: new Date().toISOString(),
      sanitizedDiff: sanitizeDiff(diff)
    }
    db.auditLogs.unshift(log)
    if (db.auditLogs.length > 500) {
      db.auditLogs.length = 500
    }
  }

  // --- Collections ---
  async listCollections(includeInactive = false): Promise<Collection[]> {
    const db = this.load()
    return db.collections
      .filter((c) => includeInactive || c.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }

  async upsertCollection(
    input: Omit<Collection, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    actor: AuthUser
  ): Promise<Collection> {
    const db = this.load()
    const now = new Date().toISOString()
    const normalizedSlug = slugify(input.slug || input.name)
    const duplicateSlug = db.collections.find(
      (c) => c.slug === normalizedSlug && c.id !== input.id
    )
    if (duplicateSlug) {
      throw createError({ statusCode: 409, statusMessage: 'Ya existe una colección con ese slug.' })
    }

    if (input.id) {
      const idx = db.collections.findIndex((c) => c.id === input.id)
      if (idx === -1) {
        throw createError({ statusCode: 404, statusMessage: 'Colección no encontrada.' })
      }
      const existing = db.collections[idx]!
      const updated: Collection = {
        ...existing,
        ...input,
        id: input.id,
        slug: normalizedSlug,
        updatedAt: now
      }
      db.collections[idx] = updated
      this.recordAudit(actor, 'collection.update', 'collections', updated.id, {
        slug: updated.slug,
        name: updated.name,
        active: updated.active
      })
      this.save()
      return updated
    }

    const created: Collection = {
      ...input,
      id: normalizedSlug,
      slug: normalizedSlug,
      createdAt: now,
      updatedAt: now
    }
    db.collections.push(created)
    this.recordAudit(actor, 'collection.create', 'collections', created.id, {
      slug: created.slug,
      name: created.name
    })
    this.save()
    return created
  }

  // --- Finishes ---
  async listFinishes(includeInactive = false): Promise<Finish[]> {
    const db = this.load()
    return db.finishes.filter((f) => includeInactive || f.active)
  }

  async upsertFinish(
    input: { id?: string; name: string; colorHex: string; active: boolean },
    actor: AuthUser
  ): Promise<Finish> {
    const db = this.load()
    const now = new Date().toISOString()
    const duplicate = db.finishes.find(
      (f) => f.name.toLowerCase() === input.name.toLowerCase() && f.id !== input.id
    )
    if (duplicate) {
      throw createError({ statusCode: 409, statusMessage: 'Ya existe un acabado con ese nombre.' })
    }

    if (input.id) {
      const idx = db.finishes.findIndex((f) => f.id === input.id)
      if (idx === -1) {
        throw createError({ statusCode: 404, statusMessage: 'Acabado no encontrado.' })
      }
      const existing = db.finishes[idx]!
      const updated: Finish = { ...existing, ...input, id: input.id, updatedAt: now }
      db.finishes[idx] = updated
      this.recordAudit(actor, 'finish.update', 'finishes', updated.id, {
        name: updated.name,
        colorHex: updated.colorHex,
        active: updated.active
      })
      this.save()
      return updated
    }

    const created: Finish = {
      id: slugify(input.name) || `fin-${randomUUID().slice(0, 6)}`,
      name: input.name,
      colorHex: input.colorHex,
      active: input.active,
      createdAt: now,
      updatedAt: now
    }
    db.finishes.push(created)
    this.recordAudit(actor, 'finish.create', 'finishes', created.id, {
      name: created.name,
      colorHex: created.colorHex
    })
    this.save()
    return created
  }

  // --- Products ---
  async listAllProducts(): Promise<Product[]> {
    return this.load().products
  }

  async getProductBySlug(slug: string, onlyPublished = true): Promise<Product | null> {
    const db = this.load()
    const found = db.products.find(
      (p) => p.slug === slug && (!onlyPublished || p.status === 'published')
    )
    return found || null
  }

  async getProductById(id: string): Promise<Product | null> {
    return this.load().products.find((p) => p.id === id) || null
  }

  async incrementProductView(productId: string): Promise<void> {
    const db = this.load()
    const p = db.products.find((x) => x.id === productId)
    if (p) {
      p.viewsCount = (p.viewsCount || 0) + 1
      this.save()
    }
  }

  async createProduct(
    input: Omit<Product, 'id' | 'viewsCount' | 'createdAt' | 'updatedAt' | 'slug'> & {
      slug?: string
    },
    actor: AuthUser
  ): Promise<Product> {
    const db = this.load()
    const now = new Date().toISOString()
    const normalizedSku = input.sku.trim().toUpperCase()
    const normalizedSlug = slugify(input.slug || input.name)

    if (db.products.some((p) => p.sku.toUpperCase() === normalizedSku)) {
      throw createError({ statusCode: 409, statusMessage: `El SKU ${normalizedSku} ya está en uso.` })
    }
    if (db.products.some((p) => p.slug === normalizedSlug)) {
      throw createError({
        statusCode: 409,
        statusMessage: `El slug "${normalizedSlug}" ya está en uso.`
      })
    }

    const created: Product = {
      ...input,
      id: `prd-${randomUUID().slice(0, 8)}`,
      sku: normalizedSku,
      slug: normalizedSlug,
      viewsCount: 0,
      createdAt: now,
      updatedAt: now
    }
    db.products.unshift(created)
    this.recordAudit(actor, 'product.create', 'products', created.id, {
      sku: created.sku,
      slug: created.slug,
      status: created.status,
      priceMinor: created.priceMinor
    })
    this.save()
    return created
  }

  async updateProduct(
    id: string,
    input: Partial<Omit<Product, 'id' | 'viewsCount' | 'createdAt' | 'updatedAt'>>,
    actor: AuthUser
  ): Promise<Product> {
    const db = this.load()
    const idx = db.products.findIndex((p) => p.id === id)
    if (idx === -1) {
      throw createError({ statusCode: 404, statusMessage: 'Producto no encontrado.' })
    }
    const existing = db.products[idx]!
    const nextSku = input.sku ? input.sku.trim().toUpperCase() : existing.sku
    const nextSlug = input.slug ? slugify(input.slug) : existing.slug

    if (db.products.some((p) => p.id !== id && p.sku.toUpperCase() === nextSku)) {
      throw createError({ statusCode: 409, statusMessage: `El SKU ${nextSku} ya está en uso.` })
    }
    if (db.products.some((p) => p.id !== id && p.slug === nextSlug)) {
      throw createError({
        statusCode: 409,
        statusMessage: `El slug "${nextSlug}" ya está en uso.`
      })
    }

    const updated: Product = {
      ...existing,
      ...input,
      id,
      sku: nextSku,
      slug: nextSlug,
      updatedAt: new Date().toISOString()
    }
    db.products[idx] = updated
    this.recordAudit(actor, 'product.update', 'products', id, {
      sku: updated.sku,
      status: updated.status,
      priceMinor: updated.priceMinor,
      featured: updated.featured
    })
    this.save()
    return updated
  }

  // --- Quotes & Customers ---
  async createQuote(input: {
    idempotencyKey: string
    contact: Quote['contactSnapshot']
    items: Quote['items']
  }): Promise<{ quote: Quote; deduplicated: boolean }> {
    const db = this.load()

    const existing = db.quotes.find((q) => q.idempotencyKey === input.idempotencyKey)
    if (existing) {
      return { quote: existing, deduplicated: true }
    }

    const now = new Date().toISOString()

    // Upsert customer
    let customer = db.customers.find(
      (c) =>
        (input.contact.phone && c.phone === input.contact.phone) ||
        (input.contact.email && c.email?.toLowerCase() === input.contact.email.toLowerCase())
    )
    if (customer) {
      customer.name = input.contact.name
      customer.municipality = input.contact.municipality
      customer.quotesCount += 1
      customer.updatedAt = now
    } else {
      customer = {
        id: `cus-${randomUUID().slice(0, 8)}`,
        name: input.contact.name,
        phone: input.contact.phone || undefined,
        email: input.contact.email || undefined,
        municipality: input.contact.municipality,
        consentAt: now,
        quotesCount: 1,
        createdAt: now,
        updatedAt: now
      }
      db.customers.unshift(customer)
    }

    const seq = String(db.quotes.length + 1).padStart(4, '0')
    const year = new Date().getFullYear()
    const publicCode = `LIN-${year}-${seq}`

    const quote: Quote = {
      id: `qte-${randomUUID().slice(0, 8)}`,
      publicCode,
      customerId: customer.id,
      contactSnapshot: { ...input.contact },
      items: input.items.map((it) => ({ ...it, dimensionsCm: { ...it.dimensionsCm } })),
      status: 'nueva',
      finalAmountMinor: null,
      currency: 'GTQ',
      assignedTo: null,
      notes: input.contact.notes || '',
      consentAt: now,
      idempotencyKey: input.idempotencyKey,
      history: [
        {
          status: 'nueva',
          actorId: 'public-web',
          actorName: 'Solicitud web',
          timestamp: now,
          note: 'Solicitud registrada desde el sitio web.'
        }
      ],
      createdAt: now,
      updatedAt: now
    }

    db.quotes.unshift(quote)
    this.save()
    return { quote, deduplicated: false }
  }

  async listQuotes(statusFilter?: QuoteStatus): Promise<Quote[]> {
    const db = this.load()
    return db.quotes.filter((q) => !statusFilter || q.status === statusFilter)
  }

  async updateQuote(
    id: string,
    patch: {
      status?: QuoteStatus
      finalAmountMinor?: number | null
      assignedTo?: string | null
      notes?: string
      historyNote?: string
    },
    actor: AuthUser
  ): Promise<Quote> {
    const db = this.load()
    const idx = db.quotes.findIndex((q) => q.id === id)
    if (idx === -1) {
      throw createError({ statusCode: 404, statusMessage: 'Cotización no encontrada.' })
    }
    const existing = db.quotes[idx]!
    if (patch.status && !canTransitionQuoteStatus(existing.status, patch.status)) {
      throw createError({
        statusCode: 400,
        statusMessage: `Transición de estado no permitida: ${existing.status} → ${patch.status}`
      })
    }

    const now = new Date().toISOString()
    const nextStatus = patch.status ?? existing.status
    const nextHistory = [...existing.history]
    if (patch.status && patch.status !== existing.status) {
      nextHistory.unshift({
        status: patch.status,
        actorId: actor.uid,
        actorName: actor.name,
        timestamp: now,
        note: patch.historyNote || undefined
      })
    }

    const updated: Quote = {
      ...existing,
      status: nextStatus,
      finalAmountMinor:
        patch.finalAmountMinor !== undefined ? patch.finalAmountMinor : existing.finalAmountMinor,
      assignedTo: patch.assignedTo !== undefined ? patch.assignedTo : existing.assignedTo,
      notes: patch.notes !== undefined ? patch.notes : existing.notes,
      history: nextHistory,
      updatedAt: now
    }
    db.quotes[idx] = updated
    this.recordAudit(actor, 'quote.update', 'quotes', id, {
      publicCode: updated.publicCode,
      fromStatus: existing.status,
      toStatus: updated.status,
      finalAmountMinor: updated.finalAmountMinor
    })
    this.save()
    return updated
  }

  async listCustomers(): Promise<Customer[]> {
    return this.load().customers
  }

  // --- Settings & Audit ---
  async getSettings(): Promise<PublicSettings> {
    return { ...this.load().settings }
  }

  async updateSettings(patch: Partial<PublicSettings>, actor: AuthUser): Promise<PublicSettings> {
    const db = this.load()
    db.settings = { ...db.settings, ...patch }
    this.recordAudit(actor, 'settings.update', 'settings', 'public', patch as Record<string, unknown>)
    this.save()
    return { ...db.settings }
  }

  async listAuditLogs(): Promise<AuditLog[]> {
    return this.load().auditLogs
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const db = this.load()
    const funnel: Record<QuoteStatus, number> = {
      nueva: 0,
      en_revision: 0,
      cotizada: 0,
      aceptada: 0,
      rechazada: 0,
      cerrada: 0
    }
    for (const q of db.quotes) {
      funnel[q.status] = (funnel[q.status] || 0) + 1
    }
    const publishedProducts = db.products.filter((p) => p.status === 'published').length
    const draftProducts = db.products.filter((p) => p.status === 'draft').length
    const totalViews = db.products.reduce((acc, p) => acc + (p.viewsCount || 0), 0)
    const topProducts = [...db.products]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        viewsCount: p.viewsCount || 0,
        status: p.status
      }))

    return {
      totalProducts: db.products.length,
      publishedProducts,
      draftProducts,
      totalQuotes: db.quotes.length,
      newQuotes: funnel.nueva,
      totalCustomers: db.customers.length,
      totalViews,
      funnel,
      topProducts
    }
  }
}

let singleton: LinoaRepository | null = null

export function getRepository(): LinoaRepository {
  if (!singleton) {
    if (isFirebaseAdminConfigured()) {
      singleton = new FirestoreLinoaRepository()
    } else {
      const config = useRuntimeConfig()
      const filePath = config.dataFilePath
        ? resolve(process.cwd(), config.dataFilePath)
        : resolve(process.cwd(), '.data', 'linoa-dev.json')
      singleton = new LocalLinoaRepository(filePath)
    }
  }
  return singleton
}

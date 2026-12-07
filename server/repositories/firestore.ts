import { randomUUID } from 'node:crypto'
import { createError } from 'h3'
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore'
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
import { createDemoSeed } from '../data/demo-seed'
import { sanitizeDiff } from '../utils/auth'
import { getFirebaseAdminApp } from '../utils/firebase-admin'
import type { DashboardStats, LinoaRepository } from './types'

export class FirestoreLinoaRepository implements LinoaRepository {
  private db: Firestore

  constructor() {
    const app = getFirebaseAdminApp()
    if (!app) {
      throw new Error('Firebase Admin no está configurado.')
    }
    this.db = getFirestore(app)
  }

  private async recordAudit(
    actor: AuthUser,
    action: string,
    entity: string,
    entityId: string,
    diff: Record<string, unknown>
  ) {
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
    await this.db.collection('auditLogs').doc(log.id).set(log)
  }

  async listCollections(includeInactive = false): Promise<Collection[]> {
    const snap = await this.db.collection('collections').orderBy('sortOrder', 'asc').get()
    const items = snap.docs.map((d) => d.data() as Collection)
    return items.filter((c) => includeInactive || c.active)
  }

  async upsertCollection(
    input: Omit<Collection, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    actor: AuthUser
  ): Promise<Collection> {
    const now = new Date().toISOString()
    const normalizedSlug = slugify(input.slug || input.name)
    const existingBySlug = await this.db
      .collection('collections')
      .where('slug', '==', normalizedSlug)
      .get()
    const dup = existingBySlug.docs.find((d) => d.id !== input.id)
    if (dup) {
      throw createError({ statusCode: 409, statusMessage: 'Ya existe una colección con ese slug.' })
    }

    if (input.id) {
      const ref = this.db.collection('collections').doc(input.id)
      const doc = await ref.get()
      if (!doc.exists) {
        throw createError({ statusCode: 404, statusMessage: 'Colección no encontrada.' })
      }
      const existing = doc.data() as Collection
      const updated: Collection = {
        ...existing,
        ...input,
        id: input.id,
        slug: normalizedSlug,
        updatedAt: now
      }
      await ref.set(updated)
      await this.recordAudit(actor, 'collection.update', 'collections', updated.id, {
        slug: updated.slug,
        name: updated.name,
        active: updated.active
      })
      return updated
    }

    const created: Collection = {
      ...input,
      id: normalizedSlug,
      slug: normalizedSlug,
      createdAt: now,
      updatedAt: now
    }
    await this.db.collection('collections').doc(created.id).set(created)
    await this.recordAudit(actor, 'collection.create', 'collections', created.id, {
      slug: created.slug,
      name: created.name
    })
    return created
  }

  async listFinishes(includeInactive = false): Promise<Finish[]> {
    const snap = await this.db.collection('finishes').get()
    const items = snap.docs.map((d) => d.data() as Finish)
    return items.filter((f) => includeInactive || f.active)
  }

  async upsertFinish(
    input: { id?: string; name: string; colorHex: string; active: boolean },
    actor: AuthUser
  ): Promise<Finish> {
    const now = new Date().toISOString()
    const all = await this.listFinishes(true)
    const dup = all.find(
      (f) => f.name.toLowerCase() === input.name.toLowerCase() && f.id !== input.id
    )
    if (dup) {
      throw createError({ statusCode: 409, statusMessage: 'Ya existe un acabado con ese nombre.' })
    }

    if (input.id) {
      const ref = this.db.collection('finishes').doc(input.id)
      const doc = await ref.get()
      if (!doc.exists) {
        throw createError({ statusCode: 404, statusMessage: 'Acabado no encontrado.' })
      }
      const existing = doc.data() as Finish
      const updated: Finish = { ...existing, ...input, id: input.id, updatedAt: now }
      await ref.set(updated)
      await this.recordAudit(actor, 'finish.update', 'finishes', updated.id, {
        name: updated.name,
        colorHex: updated.colorHex,
        active: updated.active
      })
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
    await this.db.collection('finishes').doc(created.id).set(created)
    await this.recordAudit(actor, 'finish.create', 'finishes', created.id, {
      name: created.name,
      colorHex: created.colorHex
    })
    return created
  }

  async listAllProducts(): Promise<Product[]> {
    const snap = await this.db.collection('products').orderBy('createdAt', 'desc').get()
    return snap.docs.map((d) => d.data() as Product)
  }

  async getProductBySlug(slug: string, onlyPublished = true): Promise<Product | null> {
    const snap = await this.db.collection('products').where('slug', '==', slug).limit(1).get()
    const doc = snap.docs[0]
    if (!doc) return null
    const product = doc.data() as Product
    if (onlyPublished && product.status !== 'published') return null
    return product
  }

  async getProductById(id: string): Promise<Product | null> {
    const doc = await this.db.collection('products').doc(id).get()
    return doc.exists ? (doc.data() as Product) : null
  }

  async incrementProductView(productId: string): Promise<void> {
    await this.db
      .collection('products')
      .doc(productId)
      .update({ viewsCount: FieldValue.increment(1) })
  }

  async createProduct(
    input: Omit<Product, 'id' | 'viewsCount' | 'createdAt' | 'updatedAt' | 'slug'> & {
      slug?: string
    },
    actor: AuthUser
  ): Promise<Product> {
    const now = new Date().toISOString()
    const normalizedSku = input.sku.trim().toUpperCase()
    const normalizedSlug = slugify(input.slug || input.name)

    const [skuSnap, slugSnap] = await Promise.all([
      this.db.collection('products').where('sku', '==', normalizedSku).limit(1).get(),
      this.db.collection('products').where('slug', '==', normalizedSlug).limit(1).get()
    ])
    if (!skuSnap.empty) {
      throw createError({ statusCode: 409, statusMessage: `El SKU ${normalizedSku} ya está en uso.` })
    }
    if (!slugSnap.empty) {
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
    await this.db.collection('products').doc(created.id).set(created)
    await this.recordAudit(actor, 'product.create', 'products', created.id, {
      sku: created.sku,
      slug: created.slug,
      status: created.status,
      priceMinor: created.priceMinor
    })
    return created
  }

  async updateProduct(
    id: string,
    input: Partial<Omit<Product, 'id' | 'viewsCount' | 'createdAt' | 'updatedAt'>>,
    actor: AuthUser
  ): Promise<Product> {
    const ref = this.db.collection('products').doc(id)
    const doc = await ref.get()
    if (!doc.exists) {
      throw createError({ statusCode: 404, statusMessage: 'Producto no encontrado.' })
    }
    const existing = doc.data() as Product
    const nextSku = input.sku ? input.sku.trim().toUpperCase() : existing.sku
    const nextSlug = input.slug ? slugify(input.slug) : existing.slug

    const [skuSnap, slugSnap] = await Promise.all([
      this.db.collection('products').where('sku', '==', nextSku).get(),
      this.db.collection('products').where('slug', '==', nextSlug).get()
    ])
    if (skuSnap.docs.some((d) => d.id !== id)) {
      throw createError({ statusCode: 409, statusMessage: `El SKU ${nextSku} ya está en uso.` })
    }
    if (slugSnap.docs.some((d) => d.id !== id)) {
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
    await ref.set(updated)
    await this.recordAudit(actor, 'product.update', 'products', id, {
      sku: updated.sku,
      status: updated.status,
      priceMinor: updated.priceMinor,
      featured: updated.featured
    })
    return updated
  }

  async createQuote(input: {
    idempotencyKey: string
    contact: Quote['contactSnapshot']
    items: Quote['items']
  }): Promise<{ quote: Quote; deduplicated: boolean }> {
    const existingSnap = await this.db
      .collection('quotes')
      .where('idempotencyKey', '==', input.idempotencyKey)
      .limit(1)
      .get()
    if (!existingSnap.empty) {
      return { quote: existingSnap.docs[0]!.data() as Quote, deduplicated: true }
    }

    const now = new Date().toISOString()
    let customer: Customer | null = null

    if (input.contact.phone) {
      const cSnap = await this.db
        .collection('customers')
        .where('phone', '==', input.contact.phone)
        .limit(1)
        .get()
      if (!cSnap.empty) customer = cSnap.docs[0]!.data() as Customer
    }
    if (!customer && input.contact.email) {
      const cSnap = await this.db
        .collection('customers')
        .where('email', '==', input.contact.email.toLowerCase())
        .limit(1)
        .get()
      if (!cSnap.empty) customer = cSnap.docs[0]!.data() as Customer
    }

    if (customer) {
      customer = {
        ...customer,
        name: input.contact.name,
        municipality: input.contact.municipality,
        quotesCount: (customer.quotesCount || 0) + 1,
        updatedAt: now
      }
      await this.db.collection('customers').doc(customer.id).set(customer)
    } else {
      customer = {
        id: `cus-${randomUUID().slice(0, 8)}`,
        name: input.contact.name,
        phone: input.contact.phone || undefined,
        email: input.contact.email ? input.contact.email.toLowerCase() : undefined,
        municipality: input.contact.municipality,
        consentAt: now,
        quotesCount: 1,
        createdAt: now,
        updatedAt: now
      }
      await this.db.collection('customers').doc(customer.id).set(customer)
    }

    const countSnap = await this.db.collection('quotes').count().get()
    const seq = String(countSnap.data().count + 1).padStart(4, '0')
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

    await this.db.collection('quotes').doc(quote.id).set(quote)
    return { quote, deduplicated: false }
  }

  async listQuotes(statusFilter?: QuoteStatus): Promise<Quote[]> {
    const snap = await this.db.collection('quotes').orderBy('createdAt', 'desc').get()
    const all = snap.docs.map((d) => d.data() as Quote)
    return all.filter((q) => !statusFilter || q.status === statusFilter)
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
    const ref = this.db.collection('quotes').doc(id)
    const doc = await ref.get()
    if (!doc.exists) {
      throw createError({ statusCode: 404, statusMessage: 'Cotización no encontrada.' })
    }
    const existing = doc.data() as Quote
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
    await ref.set(updated)
    await this.recordAudit(actor, 'quote.update', 'quotes', id, {
      publicCode: updated.publicCode,
      fromStatus: existing.status,
      toStatus: updated.status,
      finalAmountMinor: updated.finalAmountMinor
    })
    return updated
  }

  async listCustomers(): Promise<Customer[]> {
    const snap = await this.db.collection('customers').orderBy('createdAt', 'desc').get()
    return snap.docs.map((d) => d.data() as Customer)
  }

  async getSettings(): Promise<PublicSettings> {
    const doc = await this.db.collection('settings').doc('public').get()
    if (doc.exists) {
      return doc.data() as PublicSettings
    }
    return createDemoSeed().settings
  }

  async updateSettings(patch: Partial<PublicSettings>, actor: AuthUser): Promise<PublicSettings> {
    const current = await this.getSettings()
    const next: PublicSettings = { ...current, ...patch }
    await this.db.collection('settings').doc('public').set(next)
    await this.recordAudit(
      actor,
      'settings.update',
      'settings',
      'public',
      patch as Record<string, unknown>
    )
    return next
  }

  async listAuditLogs(): Promise<AuditLog[]> {
    const snap = await this.db.collection('auditLogs').orderBy('timestamp', 'desc').limit(200).get()
    return snap.docs.map((d) => d.data() as AuditLog)
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const [products, quotes, customers] = await Promise.all([
      this.listAllProducts(),
      this.listQuotes(),
      this.listCustomers()
    ])

    const funnel: Record<QuoteStatus, number> = {
      nueva: 0,
      en_revision: 0,
      cotizada: 0,
      aceptada: 0,
      rechazada: 0,
      cerrada: 0
    }
    for (const q of quotes) {
      funnel[q.status] = (funnel[q.status] || 0) + 1
    }

    const publishedProducts = products.filter((p) => p.status === 'published').length
    const draftProducts = products.filter((p) => p.status === 'draft').length
    const totalViews = products.reduce((acc, p) => acc + (p.viewsCount || 0), 0)
    const topProducts = [...products]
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
      totalProducts: products.length,
      publishedProducts,
      draftProducts,
      totalQuotes: quotes.length,
      newQuotes: funnel.nueva,
      totalCustomers: customers.length,
      totalViews,
      funnel,
      topProducts
    }
  }
}

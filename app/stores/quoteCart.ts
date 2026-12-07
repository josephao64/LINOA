import { defineStore } from 'pinia'
import type { CartItem } from '#shared/domain/types'
import { buildCartItemKey, calculateKnownSubtotal } from '#shared/domain/quote'

const STORAGE_KEY = 'linoa-quote-cart-v1'

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `linoa-${crypto.randomUUID()}`
  }
  return `linoa-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export const useQuoteCartStore = defineStore('quoteCart', {
  state: () => ({
    items: [] as CartItem[],
    hydrated: false,
    idempotencyKey: generateIdempotencyKey()
  }),

  getters: {
    totalQuantity: (state): number => state.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalInfo: (state) => calculateKnownSubtotal(state.items)
  },

  actions: {
    hydrate() {
      if (this.hydrated || !import.meta.client) return
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) {
            this.items = parsed.map((it) => ({
              ...it,
              requestType:
                it.requestType || (it.isSpecialRequest ? 'medidas_diferentes' : 'pedido_estandar')
            }))
          }
        }
      } catch {
        this.items = []
      } finally {
        this.hydrated = true
      }
    },

    persist() {
      if (!import.meta.client) return
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items))
      } catch {
        // Ignore storage quota issues cleanly
      }
    },

    addItem(payload: Omit<CartItem, 'key'>) {
      this.hydrate()
      const key = buildCartItemKey(payload)
      const existing = this.items.find((i) => i.key === key)
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + payload.quantity)
      } else {
        this.items.push({ ...payload, key })
      }
      this.idempotencyKey = generateIdempotencyKey()
      this.persist()
    },

    updateQuantity(key: string, quantity: number) {
      this.hydrate()
      const item = this.items.find((i) => i.key === key)
      if (!item) return
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return
      item.quantity = quantity
      this.idempotencyKey = generateIdempotencyKey()
      this.persist()
    },

    removeItem(key: string) {
      this.hydrate()
      this.items = this.items.filter((i) => i.key !== key)
      this.idempotencyKey = generateIdempotencyKey()
      this.persist()
    },

    clear() {
      this.items = []
      this.idempotencyKey = generateIdempotencyKey()
      this.persist()
    },

    rotateIdempotencyKey() {
      this.idempotencyKey = generateIdempotencyKey()
    }
  }
})

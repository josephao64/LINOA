import type { Product } from '#shared/domain/types'

export interface ProductModalState {
  open: boolean
  product: Product | null
  collectionName: string
  initialMode: 'pedido_estandar' | 'medidas_diferentes'
  motion: 'pointer' | 'keyboard'
}

let lastTriggerEl: HTMLElement | null = null

export function useProductModal() {
  const state = useState<ProductModalState>('linoa-product-modal', () => ({
    open: false,
    product: null,
    collectionName: '',
    initialMode: 'pedido_estandar',
    motion: 'pointer'
  }))

  function openProductModal(
    product: Product,
    options?: {
      collectionName?: string
      initialMode?: 'pedido_estandar' | 'medidas_diferentes'
      event?: MouseEvent
    }
  ) {
    lastTriggerEl =
      options?.event?.currentTarget instanceof HTMLElement
        ? options.event.currentTarget
        : document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null

    state.value = {
      open: true,
      product,
      collectionName: options?.collectionName || '',
      initialMode: options?.initialMode || 'pedido_estandar',
      motion: options?.event && options.event.detail === 0 ? 'keyboard' : 'pointer'
    }
  }

  function closeProductModal() {
    state.value = {
      ...state.value,
      open: false
    }
  }

  function restoreTriggerFocus() {
    if (lastTriggerEl && document.contains(lastTriggerEl)) {
      lastTriggerEl.focus()
    }
    lastTriggerEl = null
  }

  return {
    state,
    openProductModal,
    closeProductModal,
    restoreTriggerFocus
  }
}

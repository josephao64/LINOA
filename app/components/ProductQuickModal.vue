<script setup lang="ts">
import type { Collection, Finish, Product, PublicSettings } from '#shared/domain/types'
import { formatAvailability, formatDimensions } from '#shared/domain/pricing'

const { state, restoreTriggerFocus } = useProductModal()

const dialog = ref<HTMLDialogElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const activeImageIndex = ref(0)
const imageFailed = ref(false)
const resolvedFinishes = ref<Finish[]>([])
const resolvedCollectionName = ref('')
const whatsappPhone = ref('')
const loadingDetails = ref(false)

let previousOverflow = ''
let scrollLocked = false

const activeProduct = computed(() => state.value.product)
const currentImage = computed(
  () => activeProduct.value?.images[activeImageIndex.value] || activeProduct.value?.images[0] || null
)

async function loadExtraDetails(product: Product) {
  loadingDetails.value = true
  try {
    const [detailRes, settingsRes] = await Promise.all([
      $fetch<{ product: Product; collection: Collection | null; finishes: Finish[] }>(
        `/api/products/${encodeURIComponent(product.slug)}`
      ).catch(() => null),
      $fetch<PublicSettings>('/api/settings/public').catch(() => null)
    ])
    if (detailRes && state.value.product?.id === product.id) {
      resolvedFinishes.value = detailRes.finishes || []
      if (detailRes.collection?.name) {
        resolvedCollectionName.value = detailRes.collection.name
      }
    }
    if (settingsRes?.whatsappPhone) {
      whatsappPhone.value = settingsRes.whatsappPhone
    }
  } finally {
    loadingDetails.value = false
  }
}

watch(
  () => state.value.open,
  async (isOpen) => {
    if (!import.meta.client) return
    if (isOpen && state.value.product) {
      activeImageIndex.value = 0
      imageFailed.value = false
      resolvedFinishes.value = []
      resolvedCollectionName.value = state.value.collectionName
      loadExtraDetails(state.value.product)

      await nextTick()
      if (dialog.value && !dialog.value.open) {
        previousOverflow = document.body.style.overflow
        dialog.value.dataset.motion = state.value.motion
        dialog.value.showModal()
        document.body.style.overflow = 'hidden'
        scrollLocked = true
        closeButton.value?.focus()
      }
    } else if (!isOpen && dialog.value?.open) {
      dialog.value.close()
    }
  }
)

function handleNativeClose() {
  if (scrollLocked) {
    document.body.style.overflow = previousOverflow
    scrollLocked = false
  }
  state.value = { ...state.value, open: false, product: null }
  restoreTriggerFocus()
}

function closeOnBackdrop(event: MouseEvent) {
  if (event.target !== dialog.value || !dialog.value) return
  const rect = dialog.value.getBoundingClientRect()
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  ) {
    dialog.value.close()
  }
}

function closeSilentlyForNavigation() {
  if (scrollLocked) {
    document.body.style.overflow = previousOverflow
    scrollLocked = false
  }
  if (dialog.value?.open) {
    dialog.value.close()
  }
  state.value = { ...state.value, open: false, product: null }
}

onBeforeUnmount(() => {
  if (scrollLocked) {
    document.body.style.overflow = previousOverflow
    scrollLocked = false
  }
})
</script>

<template>
  <Teleport to="body">
    <dialog
      v-if="activeProduct"
      ref="dialog"
      class="product-modal"
      data-testid="product-modal"
      :aria-label="`Opciones para ${activeProduct.name}`"
      @close="handleNativeClose"
      @click="closeOnBackdrop"
    >
      <div class="product-modal__shell">
        <div class="product-modal__header">
          <div class="min-w-0">
            <p class="truncate text-xs text-linoa-muted">
              {{ resolvedCollectionName || 'LINOA Studio' }} · SKU: {{ activeProduct.sku }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-3">
            <NuxtLink
              :to="`/producto/${activeProduct.slug}`"
              data-testid="modal-full-page-link"
              class="link-editorial text-xs"
              @click="closeSilentlyForNavigation"
            >
              Ver ficha completa
            </NuxtLink>
            <button
              ref="closeButton"
              type="button"
              class="icon-button"
              aria-label="Cerrar ventana de producto"
              @click="dialog?.close()"
            >
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div class="product-modal__body">
          <!-- Columna izquierda: galería y ficha técnica -->
          <div class="min-w-0 space-y-4">
            <div class="relative aspect-[1.15/1] overflow-hidden bg-linoa-sand">
              <img
                v-if="currentImage && !imageFailed"
                :src="currentImage.url"
                :alt="currentImage.alt || activeProduct.name"
                width="800"
                height="700"
                class="h-full w-full object-cover"
                @error="imageFailed = true"
              >
              <span
                v-else
                class="flex h-full items-center justify-center p-6 text-center text-sm text-linoa-muted"
              >
                Fotografía por confirmar
              </span>
              <span
                v-if="activeProduct.isDemo || currentImage?.conceptual"
                class="image-caption"
              >
                {{ activeProduct.isDemo ? 'Referencia demo' : 'Referencia conceptual' }}
              </span>
            </div>

            <div
              v-if="activeProduct.images.length > 1"
              class="flex flex-wrap gap-2"
              role="group"
              aria-label="Vistas del mueble"
            >
              <button
                v-for="(im, idx) in activeProduct.images"
                :key="im.id || idx"
                type="button"
                class="h-14 w-16 overflow-hidden border-2 bg-linoa-sand p-0"
                :class="idx === activeImageIndex ? 'border-linoa-ink' : 'border-transparent'"
                :aria-label="`Ver foto ${idx + 1}`"
                :aria-pressed="idx === activeImageIndex"
                @click="activeImageIndex = idx; imageFailed = false"
              >
                <img :src="im.url" alt="" class="h-full w-full object-cover">
              </button>
            </div>

            <dl class="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-linoa-line pt-4 text-xs">
              <dt class="text-linoa-muted">Material</dt>
              <dd class="font-medium text-linoa-ink">{{ activeProduct.material }}</dd>
              <dt class="text-linoa-muted">Grosor</dt>
              <dd class="font-medium text-linoa-ink">
                {{ activeProduct.thicknessMm ? `${activeProduct.thicknessMm} mm` : 'Por confirmar' }}
              </dd>
              <dt class="text-linoa-muted">Medidas estándar</dt>
              <dd class="font-medium text-linoa-ink">{{ formatDimensions(activeProduct.dimensionsCm) }}</dd>
            </dl>
          </div>

          <!-- Columna derecha: título y panel de pedido / cotización -->
          <div class="min-w-0">
            <h2 class="font-editorial text-3xl text-linoa-ink md:text-4xl">
              {{ activeProduct.name }}
            </h2>
            <p class="mt-2.5 text-sm leading-relaxed text-linoa-muted">
              {{ activeProduct.description }}
            </p>

            <ProductOrderPanel
              :product="activeProduct"
              :finishes="resolvedFinishes"
              :whatsapp-phone="whatsappPhone"
              :initial-mode="state.initialMode"
              @added="closeSilentlyForNavigation"
              @navigate="closeSilentlyForNavigation"
            >
              <template #availability>
                <p class="text-xs text-linoa-muted">
                  {{ formatAvailability(activeProduct.availability) }}
                  <span v-if="loadingDetails"> · Cargando acabados…</span>
                </p>
              </template>
            </ProductOrderPanel>
          </div>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

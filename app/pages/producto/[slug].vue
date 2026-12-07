<script setup lang="ts">
import type { Collection, Finish, Product, PublicSettings } from '#shared/domain/types'
import {
  formatAvailability,
  formatDimensions,
  formatPriceMinor,
  isCustomDimensionRequest
} from '#shared/domain/pricing'

const route = useRoute()
const router = useRouter()
const cart = useQuoteCartStore()
const toast = useToast()

const slug = computed(() => String(route.params.slug || ''))

const [{ data, error }, { data: settings }] = await Promise.all([
  useFetch<{
    product: Product
    collection: Collection | null
    finishes: Finish[]
    related: Product[]
  }>(() => `/api/products/${encodeURIComponent(slug.value)}`),
  useFetch<PublicSettings>('/api/settings/public')
])

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode || 404,
    statusMessage: 'Producto no disponible'
  })
}

const product = computed(() => data.value!.product)
const collection = computed(() => data.value?.collection || null)
const finishes = computed(() => data.value?.finishes || [])
const related = computed(() => data.value?.related || [])

const selectedFinishId = ref<string>(finishes.value[0]?.id || '')
const widthInput = ref<string>(product.value.dimensionsCm.width?.toString() || '')
const heightInput = ref<string>(product.value.dimensionsCm.height?.toString() || '')
const depthInput = ref<string>(product.value.dimensionsCm.depth?.toString() || '')
const shelfSide = ref<'Derecha' | 'Izquierda' | ''>(
  product.value.customizationRules.allowShelfSide ? 'Derecha' : ''
)
const quantity = ref<number>(1)
const notes = ref<string>('')
const validationError = ref<string>('')

const selectedFinish = computed(() =>
  finishes.value.find((f) => f.id === selectedFinishId.value) || finishes.value[0] || null
)

function parseDim(raw: string | number | null | undefined): number | null {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : NaN
}

const requestedDims = computed(() => ({
  width: parseDim(widthInput.value),
  height: parseDim(heightInput.value),
  depth: parseDim(depthInput.value)
}))

const isSpecialRequest = computed(() => {
  const d = requestedDims.value
  const safeDims = {
    width: Number.isNaN(d.width) ? null : d.width,
    height: Number.isNaN(d.height) ? null : d.height,
    depth: Number.isNaN(d.depth) ? null : d.depth
  }
  return isCustomDimensionRequest(safeDims, product.value)
})

const displayPrice = computed(() => {
  if (product.value.priceMinor === null) return 'Consultar precio'
  if (isSpecialRequest.value) return 'Sujeto a cotización'
  return formatPriceMinor(product.value.priceMinor)
})

function validateDimensions(): string | null {
  const d = requestedDims.value
  const labels: Record<'width' | 'height' | 'depth', string> = {
    width: 'Ancho',
    height: 'Alto',
    depth: 'Fondo'
  }
  const limits = product.value.customizationRules.limits

  for (const key of ['width', 'height', 'depth'] as const) {
    const val = d[key]
    if (val === null) continue
    if (Number.isNaN(val) || val <= 0 || val > 500) {
      return `${labels[key]} debe ser un número positivo entre 1 y 500 cm.`
    }
    if (limits) {
      const min =
        key === 'width' ? limits.minWidthCm : key === 'height' ? limits.minHeightCm : limits.minDepthCm
      const max =
        key === 'width' ? limits.maxWidthCm : key === 'height' ? limits.maxHeightCm : limits.maxDepthCm
      if (min != null && val < min) return `${labels[key]} mínimo permitido: ${min} cm.`
      if (max != null && val > max) return `${labels[key]} máximo permitido: ${max} cm.`
    }
  }

  if (!Number.isInteger(quantity.value) || quantity.value < 1 || quantity.value > 99) {
    return 'La cantidad debe ser un número entero entre 1 y 99.'
  }

  return null
}

function addToQuote() {
  validationError.value = ''
  const err = validateDimensions()
  if (err) {
    validationError.value = err
    return
  }

  const d = requestedDims.value
  const safeDims = {
    width: Number.isNaN(d.width) ? null : d.width,
    height: Number.isNaN(d.height) ? null : d.height,
    depth: Number.isNaN(d.depth) ? null : d.depth
  }

  const special = isCustomDimensionRequest(safeDims, product.value)

  cart.addItem({
    productId: product.value.id,
    slug: product.value.slug,
    sku: product.value.sku,
    name: product.value.name,
    imageUrl: product.value.images[0]?.url || '/images/work.webp',
    finish: selectedFinish.value?.name || 'Por confirmar',
    dimensionsCm: safeDims,
    shelfSide: product.value.customizationRules.allowShelfSide ? shelfSide.value : '',
    quantity: quantity.value,
    notes: notes.value.trim(),
    unitPriceMinor: special ? null : product.value.priceMinor,
    isSpecialRequest: special
  })

  toast.show('Mueble agregado a tu cotización.')
  router.push('/cotizar')
}

useSeoMeta({
  title: () => `${product.value.name} | LINOA Studio`,
  description: () => product.value.description
})
</script>

<template>
  <section class="linoa-container pb-20 pt-8 md:pt-12">
    <nav aria-label="Ruta de navegación" class="mb-6 text-xs text-linoa-muted">
      <NuxtLink to="/" class="hover:text-linoa-ink">Inicio</NuxtLink>
      <span class="mx-2">/</span>
      <NuxtLink
        :to="collection ? `/colecciones/${collection.slug}` : '/colecciones'"
        class="hover:text-linoa-ink"
      >
        {{ collection?.subtitle || 'Colecciones' }}
      </NuxtLink>
      <span class="mx-2">/</span>
      <span class="text-linoa-ink">{{ product.name }}</span>
    </nav>

    <div class="grid gap-10 lg:grid-cols-12 lg:items-start">
      <!-- Galería -->
      <div class="product-gallery-column min-w-0 lg:col-span-7">
        <ProductGallery :images="product.images" :product-name="product.name" />
      </div>

      <!-- Detalle y Configurador 2D -->
      <div class="min-w-0 lg:col-span-5">
        <div class="flex flex-wrap items-center gap-2 text-xs text-linoa-muted">
          <span>{{ collection?.name || 'LINOA Studio' }}</span>
          <span aria-hidden="true">·</span>
          <span>SKU: {{ product.sku }}</span>
          <span
            v-if="product.isDemo"
            class="border border-linoa-gold bg-linoa-ivory px-2 py-0.5 text-[11px] text-linoa-ink"
          >
            Referencia demo
          </span>
        </div>

        <h1 class="mt-2 text-4xl text-linoa-ink md:text-5xl">{{ product.name }}</h1>
        <p class="mt-4 text-sm leading-relaxed text-linoa-muted">{{ product.description }}</p>

        <div class="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-y border-linoa-line py-4">
          <p data-testid="product-price" class="text-2xl font-normal text-linoa-ink">
            {{ displayPrice }}
          </p>
          <p class="text-sm text-linoa-muted">
            {{ formatAvailability(product.availability) }}
          </p>
        </div>

        <!-- Configurador -->
        <form class="mt-6 space-y-5" @submit.prevent="addToQuote">
          <h2 class="text-2xl text-linoa-ink">Personaliza tu mueble</h2>

          <FurniturePreview
            :collection-id="product.collectionId"
            :finish-color="selectedFinish?.colorHex || '#F5F3EE'"
            :width="Number.isNaN(requestedDims.width) ? null : requestedDims.width"
            :height="Number.isNaN(requestedDims.height) ? null : requestedDims.height"
            :depth="Number.isNaN(requestedDims.depth) ? null : requestedDims.depth"
            :shelf-side="shelfSide"
          />

          <!-- Acabados -->
          <div v-if="finishes.length">
            <span class="block text-sm text-linoa-ink">
              Acabado: <strong>{{ selectedFinish?.name }}</strong>
            </span>
            <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="Seleccionar acabado">
              <button
                v-for="f in finishes"
                :key="f.id"
                type="button"
                class="inline-flex min-h-11 items-center gap-2 border-2 px-3 py-2 text-sm transition-colors"
                :class="
                  selectedFinishId === f.id
                    ? 'border-linoa-ink bg-linoa-ivory font-medium'
                    : 'border-linoa-line bg-linoa-paper hover:border-linoa-ink'
                "
                :aria-pressed="selectedFinishId === f.id"
                @click="selectedFinishId = f.id"
              >
                <span
                  class="inline-block h-4 w-4 rounded-full border border-[#A99B8A]"
                  :style="{ backgroundColor: f.colorHex }"
                  aria-hidden="true"
                />
                {{ f.name }}
              </button>
            </div>
          </div>

          <!-- Medidas -->
          <div v-if="product.customizationRules.enabled" class="grid grid-cols-3 gap-2.5">
            <label class="block text-xs text-linoa-muted">
              Ancho (cm)
              <input
                v-model="widthInput"
                type="number"
                min="1"
                max="500"
                step="0.5"
                placeholder="A definir"
                class="linoa-input mt-1"
              >
            </label>
            <label class="block text-xs text-linoa-muted">
              Alto (cm)
              <input
                v-model="heightInput"
                type="number"
                min="1"
                max="500"
                step="0.5"
                placeholder="A definir"
                class="linoa-input mt-1"
              >
            </label>
            <label class="block text-xs text-linoa-muted">
              Fondo (cm)
              <input
                v-model="depthInput"
                type="number"
                min="1"
                max="500"
                step="0.5"
                placeholder="A definir"
                class="linoa-input mt-1"
              >
            </label>
          </div>

          <p
            v-if="product.customizationRules.enabled && !product.customizationRules.limits"
            class="text-xs text-linoa-muted"
          >
            Si ingresas medidas personalizadas, se registrarán como solicitud especial sujeta a validación técnica de producción.
          </p>

          <!-- Ubicación de entrepaños -->
          <label
            v-if="product.customizationRules.allowShelfSide"
            class="block text-sm text-linoa-ink"
          >
            Ubicación de entrepaños
            <select v-model="shelfSide" class="linoa-input mt-1.5">
              <option value="Derecha">Derecha</option>
              <option value="Izquierda">Izquierda</option>
            </select>
          </label>

          <!-- Cantidad -->
          <label class="block text-sm text-linoa-ink">
            Cantidad
            <input
              v-model.number="quantity"
              type="number"
              min="1"
              max="99"
              step="1"
              required
              class="linoa-input mt-1.5 w-28"
            >
          </label>

          <!-- Observaciones -->
          <label class="block text-sm text-linoa-ink">
            Observaciones (opcional)
            <textarea
              v-model="notes"
              rows="3"
              placeholder="Ej. espacio para cables, altura de silla, iluminación..."
              class="linoa-input mt-1.5"
            />
          </label>

          <p v-if="validationError" role="alert" class="text-sm text-red-800">
            {{ validationError }}
          </p>

          <button type="submit" class="btn-primary w-full" data-testid="add-to-quote">
            Agregar a mi cotización
          </button>
        </form>

        <!-- Especificaciones -->
        <dl class="mt-8 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-linoa-line pt-6 text-sm">
          <dt class="text-linoa-muted">Material</dt>
          <dd class="font-medium text-linoa-ink">{{ product.material }}</dd>

          <dt class="text-linoa-muted">Grosor</dt>
          <dd class="font-medium text-linoa-ink">
            {{ product.thicknessMm ? `${product.thicknessMm} mm` : 'Por confirmar' }}
          </dd>

          <dt class="text-linoa-muted">Medidas estándar</dt>
          <dd class="font-medium text-linoa-ink">{{ formatDimensions(product.dimensionsCm) }}</dd>
        </dl>

        <details class="mt-6 border-t border-linoa-line pt-4">
          <summary class="cursor-pointer text-sm font-medium text-linoa-ink">
            Cuidados y condiciones de entrega
          </summary>
          <p class="mt-3 text-xs leading-relaxed text-linoa-muted">
            Limpiar con un paño suave y seco o ligeramente humedecido; evitar humedad excesiva y solventes abrasivos.
            {{ settings?.deliveryConditions || 'Consulta cobertura y plazos de entrega con nuestro equipo.' }}
          </p>
        </details>
      </div>
    </div>

    <!-- Relacionados -->
    <section v-if="related.length" class="mt-20 border-t border-linoa-line pt-14">
      <h2 class="mb-8 text-3xl text-linoa-ink md:text-4xl">También te puede interesar</h2>
      <div class="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCard v-for="item in related" :key="item.id" :product="item" />
      </div>
    </section>
  </section>
</template>

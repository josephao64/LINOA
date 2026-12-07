<script setup lang="ts">
import type {
  Collection,
  Finish,
  Product,
  PublicSettings,
  QuoteItemInput,
  QuoteRequestType
} from '#shared/domain/types'
import {
  formatAvailability,
  formatDimensions,
  formatPriceMinor
} from '#shared/domain/pricing'
import {
  buildQuoteMessage,
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_PHONE,
  formatWhatsAppDisplay
} from '#shared/domain/quote'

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

const requestMode = ref<'pedido_estandar' | 'medidas_diferentes'>(
  route.query.modo === 'medidas' ? 'medidas_diferentes' : 'pedido_estandar'
)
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
const directMessage = ref<string>('')

const selectedFinish = computed(() =>
  finishes.value.find((f) => f.id === selectedFinishId.value) || finishes.value[0] || null
)

const whatsappPhone = computed(
  () => settings.value?.whatsappPhone || DEFAULT_WHATSAPP_PHONE
)
const whatsappDisplay = computed(() => formatWhatsAppDisplay(whatsappPhone.value))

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

const displayPrice = computed(() => {
  if (requestMode.value === 'medidas_diferentes') return 'Sujeto a cotización'
  if (product.value.priceMinor === null) return 'Consultar precio'
  return formatPriceMinor(product.value.priceMinor)
})

function validateForm(): string | null {
  if (requestMode.value === 'medidas_diferentes') {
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
  }

  if (!Number.isInteger(quantity.value) || quantity.value < 1 || quantity.value > 99) {
    return 'La cantidad debe ser un número entero entre 1 y 99.'
  }

  return null
}

function buildCurrentPayload(): {
  requestType: QuoteRequestType
  dims: { width: number | null; height: number | null; depth: number | null }
  isSpecial: boolean
  item: QuoteItemInput
} {
  const isCustom = requestMode.value === 'medidas_diferentes'
  const d = requestedDims.value
  const dims = isCustom
    ? {
        width: Number.isNaN(d.width) ? null : d.width,
        height: Number.isNaN(d.height) ? null : d.height,
        depth: Number.isNaN(d.depth) ? null : d.depth
      }
    : { ...product.value.dimensionsCm }

  const requestType: QuoteRequestType = isCustom ? 'medidas_diferentes' : 'pedido_estandar'
  const isSpecial = isCustom || product.value.priceMinor === null

  return {
    requestType,
    dims,
    isSpecial,
    item: {
      productId: product.value.id,
      skuSnapshot: product.value.sku,
      nameSnapshot: product.value.name,
      requestType,
      imageUrl: product.value.images[0]?.url || '/images/work.webp',
      finish: selectedFinish.value?.name || 'Por confirmar',
      dimensionsCm: dims,
      shelfSide: product.value.customizationRules.allowShelfSide ? shelfSide.value : '',
      quantity: quantity.value,
      notes: notes.value.trim(),
      unitPriceMinor: isCustom ? null : product.value.priceMinor,
      isSpecialRequest: isSpecial
    }
  }
}

async function copyMessage(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.show('Mensaje copiado al portapapeles.')
  } catch {
    toast.show('No se pudo copiar automáticamente. Selecciona el texto del recuadro.')
  }
}

async function sendDirectWhatsApp() {
  validationError.value = ''
  const err = validateForm()
  if (err) {
    validationError.value = err
    return
  }

  const { item } = buildCurrentPayload()
  const message = buildQuoteMessage([item])
  directMessage.value = message

  const url = buildWhatsAppUrl(whatsappPhone.value, message)
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
    toast.show(
      requestMode.value === 'pedido_estandar'
        ? `Abriendo WhatsApp (${whatsappDisplay.value}) con tu pedido.`
        : `Abriendo WhatsApp (${whatsappDisplay.value}) con tu cotización a medida.`
    )
  } else {
    await copyMessage(message)
  }
}

function addToQuote() {
  validationError.value = ''
  const err = validateForm()
  if (err) {
    validationError.value = err
    return
  }

  const { requestType, dims, isSpecial } = buildCurrentPayload()

  cart.addItem({
    productId: product.value.id,
    slug: product.value.slug,
    sku: product.value.sku,
    name: product.value.name,
    requestType,
    imageUrl: product.value.images[0]?.url || '/images/work.webp',
    finish: selectedFinish.value?.name || 'Por confirmar',
    dimensionsCm: dims,
    shelfSide: product.value.customizationRules.allowShelfSide ? shelfSide.value : '',
    quantity: quantity.value,
    notes: notes.value.trim(),
    unitPriceMinor: requestType === 'medidas_diferentes' ? null : product.value.priceMinor,
    isSpecialRequest: isSpecial
  })

  toast.show(
    requestType === 'pedido_estandar'
      ? 'Pedido agregado a tu solicitud.'
      : 'Cotización con medidas diferentes agregada a tu cesta.'
  )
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

      <!-- Detalle, pedido directo por WhatsApp y configurador con medidas diferentes -->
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

        <!-- Selector de modalidad: Pedir mueble ya hecho vs. Cotizar con medidas diferentes -->
        <div class="mt-6">
          <p class="mb-2.5 text-sm font-medium text-linoa-ink">¿Cómo deseas solicitar este mueble?</p>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Tipo de solicitud">
            <button
              type="button"
              data-testid="mode-standard"
              :aria-pressed="requestMode === 'pedido_estandar'"
              class="min-h-12 border px-4 py-2.5 text-left text-sm transition-colors"
              :class="
                requestMode === 'pedido_estandar'
                  ? 'border-linoa-ink bg-linoa-ink text-linoa-ivory'
                  : 'border-linoa-line bg-linoa-paper text-linoa-ink hover:border-linoa-ink'
              "
              @click="requestMode = 'pedido_estandar'; validationError = ''"
            >
              <span class="block font-medium">Pedir ya hecho</span>
              <span
                class="block text-xs"
                :class="requestMode === 'pedido_estandar' ? 'text-linoa-sand' : 'text-linoa-muted'"
              >
                Modelo estándar por WhatsApp
              </span>
            </button>

            <button
              type="button"
              data-testid="mode-custom"
              :aria-pressed="requestMode === 'medidas_diferentes'"
              class="min-h-12 border px-4 py-2.5 text-left text-sm transition-colors"
              :class="
                requestMode === 'medidas_diferentes'
                  ? 'border-linoa-ink bg-linoa-ink text-linoa-ivory'
                  : 'border-linoa-line bg-linoa-paper text-linoa-ink hover:border-linoa-ink'
              "
              @click="requestMode = 'medidas_diferentes'; validationError = ''"
            >
              <span class="block font-medium">Medidas diferentes</span>
              <span
                class="block text-xs"
                :class="requestMode === 'medidas_diferentes' ? 'text-linoa-sand' : 'text-linoa-muted'"
              >
                Cotizar igual a tu medida
              </span>
            </button>
          </div>
        </div>

        <!-- Formulario según modalidad -->
        <form class="mt-6 space-y-5" @submit.prevent="addToQuote">
          <template v-if="requestMode === 'medidas_diferentes'">
            <FurniturePreview
              :collection-id="product.collectionId"
              :finish-color="selectedFinish?.colorHex || '#F5F3EE'"
              :width="Number.isNaN(requestedDims.width) ? null : requestedDims.width"
              :height="Number.isNaN(requestedDims.height) ? null : requestedDims.height"
              :depth="Number.isNaN(requestedDims.depth) ? null : requestedDims.depth"
              :shelf-side="shelfSide"
            />
          </template>
          <div v-else class="border border-linoa-line bg-linoa-ivory px-4 py-3 text-sm text-linoa-ink">
            <p class="font-medium">Pedido directo de modelo estándar</p>
            <p class="mt-1 text-xs text-linoa-muted">
              Medidas estándar: {{ formatDimensions(product.dimensionsCm) }}. Confirma disponibilidad y entrega directo en nuestro WhatsApp {{ whatsappDisplay }}.
            </p>
          </div>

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

          <!-- Medidas personalizadas (solo cuando se elige medidas diferentes) -->
          <template v-if="requestMode === 'medidas_diferentes' && product.customizationRules.enabled">
            <div class="grid grid-cols-3 gap-2.5">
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
            <p class="text-xs text-linoa-muted">
              Las medidas personalizadas se registran como solicitud especial sujeta a validación técnica y cotización de producción.
            </p>
          </template>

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
              :placeholder="
                requestMode === 'pedido_estandar'
                  ? 'Ej. municipio de entrega, horario preferido...'
                  : 'Ej. espacio para cables, altura de silla, cajones adicionales...'
              "
              class="linoa-input mt-1.5"
            />
          </label>

          <p v-if="validationError" role="alert" class="text-sm text-red-800">
            {{ validationError }}
          </p>

          <!-- Botones de acción según modalidad -->
          <div v-if="requestMode === 'pedido_estandar'" class="space-y-3">
            <button
              type="button"
              class="btn-primary w-full"
              data-testid="whatsapp-direct-order"
              @click="sendDirectWhatsApp"
            >
              Pedir por WhatsApp ({{ whatsappDisplay }})
            </button>
            <button type="submit" class="btn-secondary w-full" data-testid="add-to-quote">
              Agregar a mi cesta de pedidos
            </button>
          </div>

          <div v-else class="space-y-3">
            <button type="submit" class="btn-primary w-full" data-testid="add-to-quote">
              Agregar a mi cotización
            </button>
            <button
              type="button"
              class="btn-secondary w-full"
              data-testid="whatsapp-direct-custom"
              @click="sendDirectWhatsApp"
            >
              Cotizar por WhatsApp ({{ whatsappDisplay }})
            </button>
          </div>

          <!-- Respaldo para copiar mensaje predeterminado -->
          <div v-if="directMessage" class="space-y-2 border border-linoa-line bg-linoa-ivory p-4">
            <label class="block text-xs font-medium text-linoa-ink">
              Mensaje predeterminado para WhatsApp ({{ whatsappDisplay }})
              <textarea :value="directMessage" readonly rows="6" class="linoa-input mt-1.5 text-xs" />
            </label>
            <button type="button" class="btn-ghost text-xs" @click="copyMessage(directMessage)">
              Copiar mensaje
            </button>
          </div>
        </form>

        <!-- Enlace para cotizar una idea propia -->
        <div class="mt-6 border border-linoa-gold/60 bg-linoa-ivory px-4 py-3.5 text-sm">
          <p class="font-medium text-linoa-ink">¿Tienes otro diseño en mente?</p>
          <p class="mt-1 text-xs text-linoa-muted">
            Cuéntanos tus medidas y detalles para cotizar un mueble desde cero.
          </p>
          <NuxtLink to="/cotizar-idea" class="link-editorial mt-2">
            Cotizar tu propia idea
          </NuxtLink>
        </div>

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

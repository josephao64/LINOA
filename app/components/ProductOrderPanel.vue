<script setup lang="ts">
import type {
  Finish,
  Product,
  QuoteItemInput,
  QuoteRequestType
} from '#shared/domain/types'
import {
  formatDimensions,
  formatPriceMinor
} from '#shared/domain/pricing'
import {
  buildQuoteMessage,
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_PHONE,
  formatWhatsAppDisplay
} from '#shared/domain/quote'

const props = withDefaults(
  defineProps<{
    product: Product
    finishes: Finish[]
    whatsappPhone?: string
    initialMode?: 'pedido_estandar' | 'medidas_diferentes'
  }>(),
  {
    whatsappPhone: '',
    initialMode: 'pedido_estandar'
  }
)

const emit = defineEmits<{
  added: []
  navigate: []
}>()

const router = useRouter()
const cart = useQuoteCartStore()
const toast = useToast()

const requestMode = ref<'pedido_estandar' | 'medidas_diferentes'>(props.initialMode)
const selectedFinishId = ref<string>(props.finishes[0]?.id || '')
const widthInput = ref<string>(props.product.dimensionsCm.width?.toString() || '')
const heightInput = ref<string>(props.product.dimensionsCm.height?.toString() || '')
const depthInput = ref<string>(props.product.dimensionsCm.depth?.toString() || '')
const shelfSide = ref<'Derecha' | 'Izquierda' | ''>(
  props.product.customizationRules.allowShelfSide ? 'Derecha' : ''
)
const quantity = ref<number>(1)
const notes = ref<string>('')
const validationError = ref<string>('')
const directMessage = ref<string>('')

watch(
  () => props.product.id,
  () => {
    requestMode.value = props.initialMode
    selectedFinishId.value = props.finishes[0]?.id || ''
    widthInput.value = props.product.dimensionsCm.width?.toString() || ''
    heightInput.value = props.product.dimensionsCm.height?.toString() || ''
    depthInput.value = props.product.dimensionsCm.depth?.toString() || ''
    shelfSide.value = props.product.customizationRules.allowShelfSide ? 'Derecha' : ''
    quantity.value = 1
    notes.value = ''
    validationError.value = ''
    directMessage.value = ''
  }
)

watch(
  () => props.finishes,
  (list) => {
    if (list.length && !list.some((f) => f.id === selectedFinishId.value)) {
      selectedFinishId.value = list[0]!.id
    }
  }
)

const selectedFinish = computed(() =>
  props.finishes.find((f) => f.id === selectedFinishId.value) || props.finishes[0] || null
)

const resolvedPhone = computed(() => props.whatsappPhone || DEFAULT_WHATSAPP_PHONE)
const whatsappDisplay = computed(() => formatWhatsAppDisplay(resolvedPhone.value))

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
  if (props.product.priceMinor === null) return 'Consultar precio'
  return formatPriceMinor(props.product.priceMinor)
})

function validateForm(): string | null {
  if (requestMode.value === 'medidas_diferentes') {
    const d = requestedDims.value
    const labels: Record<'width' | 'height' | 'depth', string> = {
      width: 'Ancho',
      height: 'Alto',
      depth: 'Fondo'
    }
    const limits = props.product.customizationRules.limits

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
    : { ...props.product.dimensionsCm }

  const requestType: QuoteRequestType = isCustom ? 'medidas_diferentes' : 'pedido_estandar'
  const isSpecial = isCustom || props.product.priceMinor === null

  return {
    requestType,
    dims,
    isSpecial,
    item: {
      productId: props.product.id,
      skuSnapshot: props.product.sku,
      nameSnapshot: props.product.name,
      requestType,
      imageUrl: props.product.images[0]?.url || '/images/work.webp',
      finish: selectedFinish.value?.name || 'Por confirmar',
      dimensionsCm: dims,
      shelfSide: props.product.customizationRules.allowShelfSide ? shelfSide.value : '',
      quantity: quantity.value,
      notes: notes.value.trim(),
      unitPriceMinor: isCustom ? null : props.product.priceMinor,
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

  const url = buildWhatsAppUrl(resolvedPhone.value, message)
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
    productId: props.product.id,
    slug: props.product.slug,
    sku: props.product.sku,
    name: props.product.name,
    requestType,
    imageUrl: props.product.images[0]?.url || '/images/work.webp',
    finish: selectedFinish.value?.name || 'Por confirmar',
    dimensionsCm: dims,
    shelfSide: props.product.customizationRules.allowShelfSide ? shelfSide.value : '',
    quantity: quantity.value,
    notes: notes.value.trim(),
    unitPriceMinor: requestType === 'medidas_diferentes' ? null : props.product.priceMinor,
    isSpecialRequest: isSpecial
  })

  toast.show(
    requestType === 'pedido_estandar'
      ? 'Pedido agregado a tu solicitud.'
      : 'Cotización con medidas diferentes agregada a tu cesta.'
  )
  emit('added')
  router.push('/cotizar')
}
</script>

<template>
  <div>
    <div class="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-y border-linoa-line py-3.5">
      <p data-testid="product-price" class="text-2xl font-normal text-linoa-ink">
        {{ displayPrice }}
      </p>
      <slot name="availability" />
    </div>

    <!-- Selector de modalidad: Pedir mueble ya hecho vs. Cotizar con medidas diferentes -->
    <div class="mt-5">
      <p class="mb-2 text-sm font-medium text-linoa-ink">¿Cómo deseas solicitar este mueble?</p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Tipo de solicitud">
        <button
          type="button"
          data-testid="mode-standard"
          :aria-pressed="requestMode === 'pedido_estandar'"
          class="min-h-12 border px-3.5 py-2.5 text-left text-sm transition-colors"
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
          class="min-h-12 border px-3.5 py-2.5 text-left text-sm transition-colors"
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
    <form class="mt-5 space-y-4" @submit.prevent="addToQuote">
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
          Medidas estándar: {{ formatDimensions(product.dimensionsCm) }}. Confirma disponibilidad y entrega directo en WhatsApp {{ whatsappDisplay }}.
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

      <!-- Medidas personalizadas -->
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
          rows="2"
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
      <div v-if="requestMode === 'pedido_estandar'" class="space-y-2.5">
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

      <div v-else class="space-y-2.5">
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
          <textarea :value="directMessage" readonly rows="5" class="linoa-input mt-1.5 text-xs" />
        </label>
        <button type="button" class="btn-ghost text-xs" @click="copyMessage(directMessage)">
          Copiar mensaje
        </button>
      </div>
    </form>

    <!-- Enlace para cotizar una idea propia -->
    <div class="mt-5 border border-linoa-gold/60 bg-linoa-ivory px-4 py-3 text-sm">
      <p class="font-medium text-linoa-ink">¿Tienes otro diseño en mente?</p>
      <p class="mt-0.5 text-xs text-linoa-muted">
        Cuéntanos tus medidas y detalles para cotizar un mueble desde cero.
      </p>
      <NuxtLink to="/cotizar-idea" class="link-editorial mt-1.5" @click="$emit('navigate')">
        Cotizar tu propia idea
      </NuxtLink>
    </div>
  </div>
</template>

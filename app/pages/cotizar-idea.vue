<script setup lang="ts">
import type { Finish, PublicSettings, QuoteItemInput } from '#shared/domain/types'
import {
  buildQuoteMessage,
  DEFAULT_WHATSAPP_PHONE,
  formatWhatsAppDisplay
} from '#shared/domain/quote'

const cart = useQuoteCartStore()
const router = useRouter()
const toast = useToast()

const [{ data: finishesData }, { data: settings }] = await Promise.all([
  useFetch<{ items: Finish[] }>('/api/finishes'),
  useFetch<PublicSettings>('/api/settings/public')
])

const finishes = computed(() => finishesData.value?.items || [])
const whatsappPhone = computed(() => settings.value?.whatsappPhone || DEFAULT_WHATSAPP_PHONE)
const whatsappDisplay = computed(() => formatWhatsAppDisplay(whatsappPhone.value))

const furnitureOptions = [
  'Escritorio',
  'Tocador / Vanity',
  'Estantería / Organizador',
  'Mueble de TV',
  'Clóset / Ropería',
  'Otro'
]

const idea = reactive({
  furnitureType: 'Escritorio',
  customType: '',
  title: '',
  finish: 'Blanco',
  width: '',
  height: '',
  depth: '',
  quantity: 1,
  description: ''
})

const contact = reactive({
  name: '',
  phone: '',
  email: '',
  municipality: ''
})

const consentAccepted = ref(false)
const submitting = ref(false)
const errorMessage = ref('')
const draftMessage = ref('')
const errorSummary = ref<HTMLElement | null>(null)

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `linoa-idea-${crypto.randomUUID()}`
  }
  return `linoa-idea-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const idempotencyKey = ref(createIdempotencyKey())

interface QuoteConfirmation {
  publicCode: string
  message: string
  whatsappUrl: string | null
  deduplicated: boolean
}
const confirmation = ref<QuoteConfirmation | null>(null)

watch(errorMessage, async (msg) => {
  if (msg) {
    await nextTick()
    errorSummary.value?.focus()
  }
})

function parseDim(raw: string | number | null | undefined): number | null {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : NaN
}

const resolvedFurnitureType = computed(() =>
  idea.furnitureType === 'Otro'
    ? idea.customType.trim() || 'Mueble personalizado'
    : idea.furnitureType
)

function validateIdeaFields(): string | null {
  if (idea.furnitureType === 'Otro' && idea.customType.trim().length < 2) {
    return 'Indica qué tipo de mueble deseas cotizar.'
  }
  if (idea.description.trim().length < 10) {
    return 'Describe tu idea con al menos 10 caracteres (compartimentos, estilo, espacio, etc.).'
  }
  const dims = [
    { label: 'Ancho', value: parseDim(idea.width) },
    { label: 'Alto', value: parseDim(idea.height) },
    { label: 'Fondo', value: parseDim(idea.depth) }
  ]
  for (const d of dims) {
    if (d.value === null) continue
    if (Number.isNaN(d.value) || d.value <= 0 || d.value > 500) {
      return `${d.label} aproximado debe estar entre 1 y 500 cm.`
    }
  }
  if (!Number.isInteger(idea.quantity) || idea.quantity < 1 || idea.quantity > 99) {
    return 'La cantidad debe ser un número entero entre 1 y 99.'
  }
  return null
}

function buildIdeaItem(): QuoteItemInput {
  const w = parseDim(idea.width)
  const h = parseDim(idea.height)
  const d = parseDim(idea.depth)
  const title = idea.title.trim() || `${resolvedFurnitureType.value} — Idea propia`

  return {
    productId: `idea-${resolvedFurnitureType.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    skuSnapshot: 'IDEA-PROPIA',
    nameSnapshot: title,
    requestType: 'idea_propia',
    furnitureType: resolvedFurnitureType.value,
    imageUrl: '/images/detail.webp',
    finish: idea.finish || 'Por confirmar',
    dimensionsCm: {
      width: Number.isNaN(w) ? null : w,
      height: Number.isNaN(h) ? null : h,
      depth: Number.isNaN(d) ? null : d
    },
    shelfSide: '',
    quantity: idea.quantity,
    notes: idea.description.trim(),
    unitPriceMinor: null,
    isSpecialRequest: true
  }
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.show('Mensaje copiado al portapapeles.')
  } catch {
    toast.show('No se pudo copiar automáticamente. Selecciona el texto del recuadro.')
  }
}

function addIdeaToCart() {
  errorMessage.value = ''
  const err = validateIdeaFields()
  if (err) {
    errorMessage.value = err
    return
  }
  const item = buildIdeaItem()
  cart.addItem({
    productId: item.productId,
    slug: 'cotizar-idea',
    sku: item.skuSnapshot,
    name: item.nameSnapshot,
    requestType: 'idea_propia',
    furnitureType: item.furnitureType,
    imageUrl: item.imageUrl || '/images/detail.webp',
    finish: item.finish,
    dimensionsCm: item.dimensionsCm,
    shelfSide: '',
    quantity: item.quantity,
    notes: item.notes || '',
    unitPriceMinor: null,
    isSpecialRequest: true
  })
  toast.show('Tu idea fue agregada a la cesta de cotización.')
  router.push('/cotizar')
}

async function copyIdeaDraft() {
  errorMessage.value = ''
  const err = validateIdeaFields()
  if (err) {
    errorMessage.value = err
    return
  }
  const msg = buildQuoteMessage([buildIdeaItem()], {
    name: contact.name.trim(),
    phone: contact.phone.trim(),
    email: contact.email.trim(),
    municipality: contact.municipality.trim()
  })
  draftMessage.value = msg
  await copyText(msg)
}

async function submitIdeaQuote() {
  errorMessage.value = ''
  const ideaErr = validateIdeaFields()
  if (ideaErr) {
    errorMessage.value = ideaErr
    return
  }
  if (contact.name.trim().length < 2) {
    errorMessage.value = 'Ingresa tu nombre completo.'
    return
  }
  if (!contact.phone.trim() && !contact.email.trim()) {
    errorMessage.value = 'Indica al menos un teléfono o correo de contacto.'
    return
  }
  if (contact.municipality.trim().length < 2) {
    errorMessage.value = 'Indica el municipio o lugar de entrega.'
    return
  }
  if (!consentAccepted.value) {
    errorMessage.value = 'Debes aceptar el aviso de privacidad para enviar tu solicitud.'
    return
  }

  submitting.value = true
  try {
    const res = await $fetch<QuoteConfirmation>('/api/quotes', {
      method: 'POST',
      body: {
        idempotencyKey: idempotencyKey.value,
        consentAccepted: true,
        contact: {
          name: contact.name.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          municipality: contact.municipality.trim(),
          notes: ''
        },
        items: [buildIdeaItem()]
      }
    })
    confirmation.value = res
    idempotencyKey.value = createIdempotencyKey()

    if (res.whatsappUrl) {
      window.open(res.whatsappUrl, '_blank', 'noopener,noreferrer')
      toast.show(`Idea ${res.publicCode} registrada. Continúa en WhatsApp (${whatsappDisplay.value}).`)
    } else {
      toast.show(`Idea ${res.publicCode} registrada. Puedes copiar el mensaje.`)
    }
  } catch (err: any) {
    errorMessage.value =
      err?.data?.statusMessage || err?.statusMessage || 'No pudimos registrar tu solicitud.'
  } finally {
    submitting.value = false
  }
}

useSeoMeta({
  title: 'Cotizar tu propia idea | LINOA Studio',
  description:
    'Cuéntanos tu idea de mueble en melamina, medidas aproximadas y acabado deseado para recibir una cotización personalizada por WhatsApp desde Jalapa, Guatemala.'
})
</script>

<template>
  <section class="linoa-container pb-20 pt-10 md:pt-14">
    <nav aria-label="Ruta de navegación" class="mb-4 text-xs text-linoa-muted">
      <NuxtLink to="/" class="hover:text-linoa-ink">Inicio</NuxtLink>
      <span class="mx-2">/</span>
      <span class="text-linoa-ink">Cotizar tu propia idea</span>
    </nav>

    <h1 class="text-4xl text-linoa-ink md:text-6xl" data-reveal="mask">Cotiza tu propia idea</h1>
    <p class="mt-3 max-w-2xl text-base text-linoa-muted" data-reveal="rise" data-reveal-delay="1">
      ¿Tienes un mueble de melamina en mente que no está en el catálogo? Descríbenos tu idea, medidas aproximadas y acabado preferido para enviarte una cotización a nuestro WhatsApp {{ whatsappDisplay }}.
    </p>

    <!-- Confirmación -->
    <div
      v-if="confirmation"
      data-testid="idea-confirmation"
      class="mt-8 border border-linoa-gold bg-linoa-ivory p-6 md:p-8"
    >
      <p class="text-sm font-medium text-linoa-ink">Solicitud de idea propia registrada</p>
      <h2 class="mt-2 text-3xl text-linoa-ink">
        Código: <span data-testid="idea-code">{{ confirmation.publicCode }}</span>
      </h2>
      <p class="mt-3 text-sm text-linoa-muted">
        Recibimos los detalles de tu idea. Nuestro equipo en Jalapa revisará viabilidad técnica, acabados y precio final por WhatsApp.
      </p>

      <div class="mt-5 flex flex-wrap gap-3">
        <a
          v-if="confirmation.whatsappUrl"
          :href="confirmation.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="idea-whatsapp-link"
          class="btn-primary"
        >
          Enviar por WhatsApp ({{ whatsappDisplay }})
        </a>
        <button
          type="button"
          class="btn-secondary"
          @click="copyText(confirmation.message)"
        >
          Copiar mensaje
        </button>
        <NuxtLink to="/colecciones" class="btn-ghost">Explorar catálogo</NuxtLink>
      </div>

      <details class="mt-5 border-t border-linoa-line pt-4" open>
        <summary class="cursor-pointer text-xs font-medium text-linoa-ink">
          Mensaje predeterminado listo para enviar
        </summary>
        <pre class="mt-3 break-words whitespace-pre-wrap bg-linoa-paper p-4 text-xs text-linoa-ink">{{ confirmation.message }}</pre>
      </details>
    </div>

    <!-- Formulario de idea propia -->
    <form v-else class="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start" novalidate @submit.prevent="submitIdeaQuote">
      <div class="space-y-6 lg:col-span-7">
        <div>
          <h2 class="text-2xl text-linoa-ink md:text-3xl">1. Cuéntanos sobre tu mueble</h2>
          <span class="linoa-rule mt-3" aria-hidden="true" />
        </div>

        <div>
          <span class="block text-sm text-linoa-ink">Tipo de mueble *</span>
          <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="Tipo de mueble">
            <button
              v-for="opt in furnitureOptions"
              :key="opt"
              type="button"
              :aria-pressed="idea.furnitureType === opt"
              class="min-h-11 border px-4 py-2 text-sm transition-colors"
              :class="
                idea.furnitureType === opt
                  ? 'border-linoa-ink bg-linoa-ink text-linoa-ivory'
                  : 'border-linoa-line bg-linoa-paper text-linoa-ink hover:border-linoa-ink'
              "
              @click="idea.furnitureType = opt"
            >
              {{ opt }}
            </button>
          </div>
        </div>

        <label v-if="idea.furnitureType === 'Otro'" class="block text-sm text-linoa-ink">
          ¿Qué tipo de mueble imaginas? *
          <input
            v-model="idea.customType"
            name="customType"
            type="text"
            placeholder="Ej. Librera esquinera, mesa auxiliar, recibidor..."
            class="linoa-input mt-1.5"
          >
        </label>

        <label class="block text-sm text-linoa-ink">
          Nombre o referencia corta (opcional)
          <input
            v-model="idea.title"
            name="ideaTitle"
            type="text"
            placeholder="Ej. Escritorio doble con cajonera central"
            class="linoa-input mt-1.5"
          >
        </label>

        <!-- Acabado preferido -->
        <div>
          <span class="block text-sm text-linoa-ink">
            Acabado de melamina preferido: <strong>{{ idea.finish }}</strong>
          </span>
          <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="Acabado preferido">
            <button
              v-for="f in finishes"
              :key="f.id"
              type="button"
              :aria-pressed="idea.finish === f.name"
              class="inline-flex min-h-11 items-center gap-2 border-2 px-3 py-2 text-sm transition-colors"
              :class="
                idea.finish === f.name
                  ? 'border-linoa-ink bg-linoa-ivory font-medium'
                  : 'border-linoa-line bg-linoa-paper hover:border-linoa-ink'
              "
              @click="idea.finish = f.name"
            >
              <span
                class="inline-block h-4 w-4 rounded-full border border-[#A99B8A]"
                :style="{ backgroundColor: f.colorHex }"
                aria-hidden="true"
              />
              {{ f.name }}
            </button>
            <button
              type="button"
              :aria-pressed="idea.finish === 'Otro / Por definir'"
              class="inline-flex min-h-11 items-center border-2 px-3 py-2 text-sm transition-colors"
              :class="
                idea.finish === 'Otro / Por definir'
                  ? 'border-linoa-ink bg-linoa-ivory font-medium'
                  : 'border-linoa-line bg-linoa-paper hover:border-linoa-ink'
              "
              @click="idea.finish = 'Otro / Por definir'"
            >
              Otro / Por definir
            </button>
          </div>
        </div>

        <!-- Medidas aproximadas -->
        <div>
          <span class="block text-sm text-linoa-ink">Medidas aproximadas en cm (opcionales)</span>
          <div class="mt-2 grid grid-cols-3 gap-2.5">
            <label class="block text-xs text-linoa-muted">
              Ancho (cm)
              <input v-model="idea.width" name="ideaWidth" type="number" min="1" max="500" step="0.5" placeholder="Ej. 140" class="linoa-input mt-1">
            </label>
            <label class="block text-xs text-linoa-muted">
              Alto (cm)
              <input v-model="idea.height" name="ideaHeight" type="number" min="1" max="500" step="0.5" placeholder="Ej. 75" class="linoa-input mt-1">
            </label>
            <label class="block text-xs text-linoa-muted">
              Fondo (cm)
              <input v-model="idea.depth" name="ideaDepth" type="number" min="1" max="500" step="0.5" placeholder="Ej. 60" class="linoa-input mt-1">
            </label>
          </div>
          <p class="mt-1.5 text-xs text-linoa-muted">
            Las medidas son orientativas y se validarán técnicamente antes de confirmar precio y fabricación.
          </p>
        </div>

        <label class="block text-sm text-linoa-ink">
          Cantidad
          <input v-model.number="idea.quantity" type="number" min="1" max="99" step="1" class="linoa-input mt-1.5 w-28">
        </label>

        <label class="block text-sm text-linoa-ink">
          Describe tu idea *
          <textarea
            v-model="idea.description"
            name="ideaDescription"
            required
            rows="5"
            placeholder="Cuéntanos cómo lo imaginas: cantidad de cajones, entrepaños, espacio para espejo o computadora, tonos combinados o si tienes una foto de referencia para compartir por WhatsApp..."
            class="linoa-input mt-1.5"
          />
        </label>
      </div>

      <!-- Datos mínimos y envío -->
      <aside class="linoa-panel space-y-4 lg:col-span-5">
        <h2 class="text-2xl text-linoa-ink md:text-3xl">2. Tus datos y envío</h2>
        <p class="text-xs text-linoa-muted">
          Sin crear cuenta. Registramos tu solicitud con código único y abrimos WhatsApp ({{ whatsappDisplay }}) con el mensaje listo; si tienes fotos o bocetos de referencia podrás adjuntarlos directo en el chat.
        </p>

        <label class="block text-sm text-linoa-ink">
          Nombre completo *
          <input v-model="contact.name" name="name" type="text" required autocomplete="name" class="linoa-input mt-1">
        </label>

        <label class="block text-sm text-linoa-ink">
          Teléfono / WhatsApp
          <input v-model="contact.phone" name="phone" type="tel" autocomplete="tel" placeholder="Ej. 50255551234" class="linoa-input mt-1">
        </label>

        <label class="block text-sm text-linoa-ink">
          Correo electrónico (opcional si indicas teléfono)
          <input v-model="contact.email" name="email" type="email" autocomplete="email" class="linoa-input mt-1">
        </label>

        <label class="block text-sm text-linoa-ink">
          Municipio o lugar de entrega *
          <input v-model="contact.municipality" name="municipality" type="text" required placeholder="Ej. Jalapa, Cabecera" class="linoa-input mt-1">
        </label>

        <label class="flex min-h-11 items-start gap-3 py-1 text-sm text-linoa-ink">
          <input v-model="consentAccepted" type="checkbox" name="consent" class="mt-0.5 h-5 w-5 shrink-0 accent-linoa-ink">
          <span>
            Acepto el
            <NuxtLink to="/privacidad" class="underline hover:text-[#795B2D]">Aviso de privacidad</NuxtLink>
            para dar seguimiento a mi cotización.
          </span>
        </label>

        <p v-if="errorMessage" ref="errorSummary" tabindex="-1" role="alert" data-testid="idea-error" class="text-sm text-red-800">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          data-testid="submit-idea"
          :disabled="submitting"
          class="btn-primary w-full"
        >
          {{ submitting ? 'Registrando solicitud...' : `Enviar idea por WhatsApp (${whatsappDisplay})` }}
        </button>

        <button
          type="button"
          data-testid="add-idea-to-cart"
          class="btn-secondary w-full"
          @click="addIdeaToCart"
        >
          Agregar idea a mi cesta
        </button>

        <button
          type="button"
          class="btn-ghost w-full"
          @click="copyIdeaDraft"
        >
          Copiar resumen para WhatsApp
        </button>

        <label v-if="draftMessage" class="block text-xs text-linoa-ink">
          Mensaje listo para copiar manualmente
          <textarea :value="draftMessage" readonly rows="6" class="linoa-input mt-1.5 text-xs" />
        </label>
      </aside>
    </form>
  </section>
</template>

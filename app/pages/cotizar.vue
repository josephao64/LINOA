<script setup lang="ts">
import type { PublicSettings } from '#shared/domain/types'
import { formatDimensions, formatPriceMinor } from '#shared/domain/pricing'
import {
  buildQuoteMessage,
  DEFAULT_WHATSAPP_PHONE,
  formatWhatsAppDisplay,
  getRequestTypeLabel
} from '#shared/domain/quote'

const cart = useQuoteCartStore()
const toast = useToast()

const { data: settings } = await useFetch<PublicSettings>('/api/settings/public')

onMounted(() => {
  cart.hydrate()
})

useHead({
  title: 'Mi cotización | LINOA Studio',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})

const contact = reactive({
  name: '',
  phone: '',
  email: '',
  municipality: '',
  notes: ''
})

const consentAccepted = ref(false)
const submitting = ref(false)
const errorMessage = ref('')
const draftMessage = ref('')
const errorSummary = ref<HTMLElement | null>(null)
watch(errorMessage, async (message) => {
  if (message) { await nextTick(); errorSummary.value?.focus() }
})

interface QuoteConfirmation {
  publicCode: string
  message: string
  whatsappUrl: string | null
  deduplicated: boolean
}

const confirmation = ref<QuoteConfirmation | null>(null)

const hasWhatsApp = computed(() => Boolean(settings.value?.whatsappPhone || DEFAULT_WHATSAPP_PHONE))
const whatsappDisplay = computed(() =>
  formatWhatsAppDisplay(settings.value?.whatsappPhone || DEFAULT_WHATSAPP_PHONE)
)

function onQtyChange(key: string, event: Event) {
  const val = Number((event.target as HTMLInputElement).value)
  if (!Number.isInteger(val) || val < 1 || val > 99) {
    toast.show('Cantidad válida: número entero entre 1 y 99.')
    return
  }
  cart.updateQuantity(key, val)
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.show('Solicitud copiada al portapapeles.')
  } catch {
    toast.show('No se pudo copiar automáticamente. Copia el texto del recuadro.')
  }
}

async function copyCurrentDraft() {
  if (!cart.items.length) return
  const msg = buildQuoteMessage(
    cart.items.map((it) => ({
      productId: it.productId,
      skuSnapshot: it.sku,
      nameSnapshot: it.name,
      requestType: it.requestType,
      furnitureType: it.furnitureType,
      imageUrl: it.imageUrl,
      finish: it.finish,
      dimensionsCm: it.dimensionsCm,
      shelfSide: it.shelfSide,
      quantity: it.quantity,
      notes: it.notes,
      unitPriceMinor: it.unitPriceMinor,
      isSpecialRequest: it.isSpecialRequest
    })),
    contact
  )
  draftMessage.value = msg
  await copyText(msg)
}

async function submitQuote() {
  errorMessage.value = ''
  if (!cart.items.length) {
    errorMessage.value = 'Tu cesta de cotización está vacía.'
    return
  }
  if (!contact.name.trim()) {
    errorMessage.value = 'Ingresa tu nombre.'
    return
  }
  if (!contact.phone.trim() && !contact.email.trim()) {
    errorMessage.value = 'Indica al menos un teléfono o correo de contacto.'
    return
  }
  if (!contact.municipality.trim()) {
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
        idempotencyKey: cart.idempotencyKey,
        consentAccepted: true,
        contact: {
          name: contact.name.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          municipality: contact.municipality.trim(),
          notes: contact.notes.trim()
        },
        items: cart.items.map((it) => ({
          productId: it.productId,
          skuSnapshot: it.sku,
          nameSnapshot: it.name,
          requestType: it.requestType,
          furnitureType: it.furnitureType,
          imageUrl: it.imageUrl,
          finish: it.finish,
          dimensionsCm: it.dimensionsCm,
          shelfSide: it.shelfSide,
          quantity: it.quantity,
          notes: it.notes,
          unitPriceMinor: it.unitPriceMinor,
          isSpecialRequest: it.isSpecialRequest
        }))
      }
    })

    confirmation.value = res
    cart.clear()

    if (res.whatsappUrl) {
      window.open(res.whatsappUrl, '_blank', 'noopener,noreferrer')
      toast.show(`Solicitud ${res.publicCode} registrada. Continúa en WhatsApp (${whatsappDisplay.value}).`)
    } else {
      toast.show(`Solicitud ${res.publicCode} registrada. Puedes copiar el resumen.`)
    }
  } catch (err: any) {
    errorMessage.value =
      err?.data?.statusMessage || err?.statusMessage || 'No pudimos registrar tu solicitud.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="linoa-container pb-20 pt-10 md:pt-14">
    <nav aria-label="Ruta de navegación" class="mb-4 text-xs text-linoa-muted">
      <NuxtLink to="/" class="hover:text-linoa-ink">Inicio</NuxtLink>
      <span class="mx-2">/</span>
      <span class="text-linoa-ink">Mi cotización</span>
    </nav>

    <h1 class="text-4xl text-linoa-ink md:text-6xl">Mi cotización</h1>
    <p class="mt-3 max-w-2xl text-base text-linoa-muted">
      Revisa los muebles seleccionados, completa tus datos mínimos y registra tu solicitud sin necesidad de crear una cuenta.
    </p>

    <!-- Confirmación exitosa -->
    <div
      v-if="confirmation"
      data-testid="quote-confirmation"
      class="mt-8 border border-linoa-gold bg-linoa-ivory p-6 md:p-8"
    >
      <p class="text-sm font-medium text-linoa-ink">Solicitud registrada</p>
      <h2 class="mt-2 text-3xl text-linoa-ink">
        Código: <span data-testid="quote-code">{{ confirmation.publicCode }}</span>
      </h2>
      <p class="mt-3 text-sm text-linoa-muted">
        Tu solicitud quedó guardada en nuestro sistema. El precio final y las condiciones de fabricación/entrega serán confirmados por nuestro equipo comercial.
      </p>

      <div class="mt-5 flex flex-wrap gap-3">
        <a
          v-if="confirmation.whatsappUrl"
          :href="confirmation.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="quote-whatsapp-link"
          class="btn-primary"
        >
          Abrir en WhatsApp ({{ whatsappDisplay }})
        </a>
        <button
          type="button"
          class="btn-secondary"
          data-testid="copy-confirmed-quote"
          @click="copyText(confirmation.message)"
        >
          Copiar mensaje de solicitud
        </button>
        <NuxtLink to="/colecciones" class="btn-ghost">Seguir explorando</NuxtLink>
      </div>

      <p v-if="!confirmation.whatsappUrl" class="mt-4 text-xs text-linoa-muted">
        El número de WhatsApp comercial aún no está configurado. Guarda tu código y copia el mensaje para enviarlo por el canal que prefieras.
      </p>

      <details class="mt-5 border-t border-linoa-line pt-4">
        <summary class="cursor-pointer text-xs font-medium text-linoa-ink">
          Ver resumen completo enviado
        </summary>
        <pre class="mt-3 break-words whitespace-pre-wrap bg-linoa-paper p-4 text-xs text-linoa-ink">{{ confirmation.message }}</pre>
      </details>
    </div>

    <!-- Cesta y formulario -->
    <div v-else class="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
      <div class="min-w-0 lg:col-span-7">
        <div v-if="cart.items.length" class="divide-y divide-linoa-line border-y border-linoa-line">
          <article
            v-for="item in cart.items"
            :key="item.key"
            class="quote-line grid grid-cols-[80px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[120px_minmax(0,1fr)_auto]"
          >
            <img
              :src="item.imageUrl"
              :alt="item.name"
              class="aspect-[1.15/1] w-full bg-linoa-sand object-cover"
            >
            <div>
              <span class="mb-1 inline-block border border-linoa-line bg-linoa-ivory px-2 py-0.5 text-[11px] text-linoa-ink">
                {{ getRequestTypeLabel(item.requestType) }}
              </span>
              <h3 class="font-editorial text-2xl text-linoa-ink">
                <NuxtLink
                  :to="item.slug === 'cotizar-idea' ? '/cotizar-idea' : `/producto/${item.slug}`"
                  class="hover:text-[#795B2D]"
                >
                  {{ item.name }}
                </NuxtLink>
              </h3>
              <p class="mt-1 text-xs text-linoa-muted">
                SKU: {{ item.sku }} · Acabado: {{ item.finish }}
              </p>
              <p class="mt-0.5 text-xs text-linoa-muted">
                Medidas: {{ formatDimensions(item.dimensionsCm) }}
                <span v-if="item.shelfSide"> · Entrepaños: {{ item.shelfSide }}</span>
              </p>
              <p v-if="item.notes" class="mt-1 text-xs italic text-linoa-muted">
                “{{ item.notes }}”
              </p>
              <p class="mt-2 text-sm font-medium text-linoa-ink">
                {{
                  item.isSpecialRequest || item.unitPriceMinor === null
                    ? 'Sujeto a cotización'
                    : formatPriceMinor(item.unitPriceMinor)
                }}
              </p>
              <label class="mt-3 inline-flex items-center gap-2 text-xs text-linoa-muted">
                Cantidad
                <input
                  type="number"
                  min="1"
                  max="99"
                  :value="item.quantity"
                  class="linoa-input w-20 py-1.5"
                  @change="onQtyChange(item.key, $event)"
                >
              </label>
            </div>
            <div class="col-span-2 sm:col-span-1">
              <button
                type="button"
                class="link-editorial text-xs"
                @click="cart.removeItem(item.key)"
              >
                Eliminar
              </button>
            </div>
          </article>
        </div>

        <EmptyState
          v-else
          title="Tu cotización está vacía"
          description="Explora nuestros muebles ya hechos para pedirlos o adaptarlos a tus medidas, o cotiza tu propia idea desde cero."
          cta-label="Explorar catálogo"
          cta-to="/colecciones"
        >
          <div class="mt-3">
            <NuxtLink to="/cotizar-idea" class="btn-secondary">
              Cotizar tu propia idea
            </NuxtLink>
          </div>
        </EmptyState>

        <!-- Resumen de subtotal -->
        <div v-if="cart.items.length" class="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-linoa-line pb-4 text-sm">
          <span class="text-linoa-muted">Referencia de subtotal</span>
          <strong class="text-base font-medium text-linoa-ink">
            {{
              cart.subtotalInfo.subtotalMinor !== null
                ? formatPriceMinor(cart.subtotalInfo.subtotalMinor)
                : 'Sujeto a cotización'
            }}
          </strong>
        </div>
      </div>

      <!-- Formulario de datos mínimos -->
      <aside class="quote-summary linoa-panel lg:col-span-5">
        <h2 class="text-3xl text-linoa-ink">Datos de contacto</h2>
        <p class="mt-2 text-xs text-linoa-muted">
          Sin registro obligatorio. Guardaremos tu solicitud con un código único antes de abrir WhatsApp.
        </p>

        <form class="mt-5 space-y-4" novalidate @submit.prevent="submitQuote">
          <label class="block text-sm text-linoa-ink">
            Nombre completo *
            <input
              v-model="contact.name"
              name="name"
              type="text"
              required
              autocomplete="name"
              class="linoa-input mt-1"
            >
          </label>

          <label class="block text-sm text-linoa-ink">
            Teléfono / WhatsApp
            <input
              v-model="contact.phone"
              name="phone"
              type="tel"
              autocomplete="tel"
              placeholder="Ej. 50255551234"
              class="linoa-input mt-1"
            >
          </label>

          <label class="block text-sm text-linoa-ink">
            Correo electrónico (opcional si indicas teléfono)
            <input
              v-model="contact.email"
              name="email"
              type="email"
              autocomplete="email"
              class="linoa-input mt-1"
            >
          </label>

          <label class="block text-sm text-linoa-ink">
            Municipio o lugar de entrega *
            <input
              v-model="contact.municipality"
              name="municipality"
              type="text"
              required
              placeholder="Ej. Jalapa, Cabecera"
              class="linoa-input mt-1"
            >
          </label>

          <label class="block text-sm text-linoa-ink">
            Observaciones generales
            <textarea
              v-model="contact.notes"
              name="notes"
              rows="3"
              class="linoa-input mt-1"
            />
          </label>

          <label class="flex min-h-11 items-start gap-3 py-2 text-sm text-linoa-ink">
            <input
              v-model="consentAccepted"
              type="checkbox"
              name="consent"
              class="mt-0.5 h-5 w-5 shrink-0 accent-linoa-ink"
            >
            <span>
              Acepto el
              <NuxtLink to="/privacidad" class="underline hover:text-[#795B2D]">
                Aviso de privacidad
              </NuxtLink>
              para el seguimiento de mi cotización.
            </span>
          </label>

          <div v-if="!hasWhatsApp" class="linoa-notice text-xs">
            WhatsApp comercial pendiente de configuración. Al registrar tu solicitud podrás copiar el resumen y conservar tu código único.
          </div>

          <p v-if="errorMessage" ref="errorSummary" tabindex="-1" role="alert" data-testid="quote-error" class="text-sm text-red-800">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            data-testid="submit-quote"
            :disabled="!cart.items.length || submitting"
            class="btn-primary w-full"
          >
            {{
              submitting
                ? 'Registrando solicitud...'
                : hasWhatsApp
                  ? `Registrar y enviar por WhatsApp (${whatsappDisplay})`
                  : 'Registrar solicitud'
            }}
          </button>

          <button
            type="button"
            data-testid="copy-draft-quote"
            :disabled="!cart.items.length"
            class="btn-secondary w-full"
            @click="copyCurrentDraft"
          >
            Copiar solicitud
          </button>
          <label v-if="draftMessage" class="block text-sm">
            Resumen para copiar manualmente
            <textarea :value="draftMessage" readonly rows="6" class="linoa-input mt-2" />
          </label>
        </form>
      </aside>
    </div>
  </section>
</template>

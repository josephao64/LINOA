<script setup lang="ts">
import type { PublicSettings } from '#shared/domain/types'
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_PHONE, formatWhatsAppDisplay } from '#shared/domain/quote'

const { data: settings } = await useFetch<PublicSettings>('/api/settings/public')
const toast = useToast()

const form = reactive({
  name: '',
  contact: '',
  message: ''
})

useSeoMeta({
  title: 'Contacto | LINOA Studio',
  description: 'Comunícate con LINOA Studio en Jalapa, Guatemala para resolver dudas sobre muebles y cotizaciones.'
})

const preparedMessage = ref('')
const whatsappPhone = computed(() => settings.value?.whatsappPhone || DEFAULT_WHATSAPP_PHONE)
const whatsappDisplay = computed(() => formatWhatsAppDisplay(whatsappPhone.value))
const hasWhatsApp = computed(() => Boolean(whatsappPhone.value))

function buildContactMessage() {
  return [
    'Hola, LINOA Studio.',
    `Nombre: ${form.name.trim()}`,
    form.contact.trim() ? `Contacto: ${form.contact.trim()}` : '',
    `Mensaje: ${form.message.trim()}`
  ]
    .filter(Boolean)
    .join('\n')
}

async function copyContactMessage() {
  if (!form.name.trim() || !form.message.trim()) {
    toast.show('Completa tu nombre y mensaje.')
    return
  }
  const msg = buildContactMessage()
  preparedMessage.value = msg
  await copyFallback(msg)
}

async function copyFallback(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.show('Mensaje copiado al portapapeles.')
  } catch {
    toast.show('No se pudo copiar automáticamente. Selecciona el texto manualmente.')
  }
}

async function handleSubmit() {
  if (!form.name.trim() || !form.message.trim()) {
    toast.show('Completa tu nombre y mensaje.')
    return
  }
  const msg = buildContactMessage()

  preparedMessage.value = msg
  const url = buildWhatsAppUrl(whatsappPhone.value, msg)
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
    toast.show('Continúa en WhatsApp o copia el mensaje de abajo.')
  } else {
    await copyFallback(msg)
  }
}
</script>

<template>
  <section class="linoa-container pb-20 pt-10 md:pt-14">
    <nav aria-label="Ruta de navegación" class="mb-4 text-xs text-linoa-muted">
      <NuxtLink to="/" class="hover:text-linoa-ink">Inicio</NuxtLink>
      <span class="mx-2">/</span>
      <span class="text-linoa-ink">Contacto</span>
    </nav>

    <h1 class="text-4xl text-linoa-ink md:text-6xl" data-reveal="mask">Hablemos de tu espacio</h1>
    <p class="mt-3 max-w-xl text-base text-linoa-muted" data-reveal="rise" data-reveal-delay="1">
      Estamos para orientarte sobre acabados, medidas y cotizaciones.
    </p>

    <div class="mt-10 grid gap-10 lg:grid-cols-12">
      <div class="space-y-5 lg:col-span-5" data-reveal="rise" data-reveal-delay="1">
        <h2 class="text-3xl text-linoa-ink">Desde Jalapa, Guatemala</h2>
        <p class="text-sm text-linoa-muted">
          {{ settings?.deliveryConditions || 'Consulta cobertura y condiciones de entrega con nuestro equipo.' }}
        </p>

        <div v-if="hasWhatsApp">
          <a
            :href="`https://wa.me/${whatsappPhone}`"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary"
          >
            Escribir por WhatsApp ({{ whatsappDisplay }})
          </a>
        </div>
        <div v-else class="linoa-notice">
          El número comercial de WhatsApp aún está pendiente de configuración. Puedes redactar tu mensaje y copiarlo desde el formulario.
        </div>

        <p v-if="settings?.email" class="text-sm">
          Correo:
          <a :href="`mailto:${settings.email}`" class="link-editorial">{{ settings.email }}</a>
        </p>

        <div class="flex gap-5 pt-2">
          <a
            v-if="settings?.instagramUrl"
            :href="settings.instagramUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="link-editorial"
          >
            Instagram
          </a>
          <a
            v-if="settings?.facebookUrl"
            :href="settings.facebookUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="link-editorial"
          >
            Facebook
          </a>
        </div>
      </div>

      <form class="linoa-panel space-y-4 lg:col-span-7" @submit.prevent="handleSubmit">
        <h2 class="text-2xl text-linoa-ink">Envíanos un mensaje</h2>

        <label class="block text-sm text-linoa-ink">
          Nombre completo
          <input v-model="form.name" type="text" required autocomplete="name" class="linoa-input mt-1.5">
        </label>

        <label class="block text-sm text-linoa-ink">
          Teléfono o correo (opcional)
          <input v-model="form.contact" type="text" class="linoa-input mt-1.5">
        </label>

        <label class="block text-sm text-linoa-ink">
          Mensaje
          <textarea
            v-model="form.message"
            required
            rows="4"
            placeholder="Cuéntanos qué mueble te interesa o las medidas de tu espacio..."
            class="linoa-input mt-1.5"
          />
        </label>

        <div class="flex flex-wrap gap-3">
          <button type="submit" class="btn-primary w-full sm:w-auto">
            {{ hasWhatsApp ? `Abrir WhatsApp (${whatsappDisplay})` : 'Copiar mensaje' }}
          </button>
          <button
            v-if="hasWhatsApp"
            type="button"
            class="btn-secondary w-full sm:w-auto"
            @click="copyContactMessage"
          >
            Copiar mensaje
          </button>
        </div>
        <div v-if="preparedMessage" class="space-y-3 border-t border-linoa-line pt-5">
          <label class="block text-sm">
            Tu mensaje, listo para copiar
            <textarea :value="preparedMessage" readonly rows="5" class="linoa-input mt-2" />
          </label>
          <p class="text-sm text-linoa-muted">Si WhatsApp no abre o falla la copia automática, selecciona y copia este texto.</p>
          <button v-if="hasWhatsApp" type="button" class="btn-secondary" @click="copyFallback(preparedMessage)">Copiar nuevamente</button>
        </div>
      </form>
    </div>
  </section>
</template>

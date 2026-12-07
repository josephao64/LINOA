<script setup lang="ts">
import type { PublicSettings } from '#shared/domain/types'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const toast = useToast()
const { data, error, refresh } = await useFetch<PublicSettings>('/api/admin/settings')

const form = reactive<PublicSettings>({
  whatsappPhone: '',
  email: '',
  instagramUrl: '',
  facebookUrl: '',
  locationLabel: 'Jalapa, Guatemala',
  heroTitle: '',
  heroIntro: '',
  deliveryConditions: '',
  currency: 'GTQ',
  policiesStatus: 'draft'
})

watchEffect(() => {
  if (data.value) {
    Object.assign(form, data.value)
  }
})

const saveError = ref('')
const saving = ref(false)

async function saveSettings() {
  saveError.value = ''
  saving.value = true
  try {
    await $fetch('/api/admin/settings', {
      method: 'PATCH',
      body: {
        whatsappPhone: form.whatsappPhone,
        email: form.email,
        instagramUrl: form.instagramUrl,
        facebookUrl: form.facebookUrl,
        locationLabel: form.locationLabel,
        heroTitle: form.heroTitle,
        heroIntro: form.heroIntro,
        deliveryConditions: form.deliveryConditions,
        policiesStatus: form.policiesStatus
      }
    })
    toast.show('Configuración comercial actualizada.')
    await refresh()
  } catch (err: any) {
    saveError.value = err?.data?.statusMessage || 'No se pudo guardar la configuración.'
  } finally {
    saving.value = false
  }
}

useHead({ title: 'Configuración | Administración LINOA Studio' })
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <h1 class="text-4xl text-linoa-ink">Configuración comercial</h1>

    <div v-if="error" class="linoa-notice">
      Acceso denegado: {{ error.statusMessage }}
    </div>

    <form v-else class="linoa-panel space-y-4" @submit.prevent="saveSettings">
      <label class="block text-xs text-linoa-muted">
        WhatsApp comercial (código país + número, ej. 50255551234; vacío = desactivado)
        <input v-model="form.whatsappPhone" type="tel" class="linoa-input mt-1">
      </label>

      <label class="block text-xs text-linoa-muted">
        Correo de contacto
        <input v-model="form.email" type="email" class="linoa-input mt-1">
      </label>

      <div class="grid gap-3 sm:grid-cols-2">
        <label class="block text-xs text-linoa-muted">
          Instagram (URL HTTPS)
          <input v-model="form.instagramUrl" type="url" class="linoa-input mt-1">
        </label>
        <label class="block text-xs text-linoa-muted">
          Facebook (URL HTTPS)
          <input v-model="form.facebookUrl" type="url" class="linoa-input mt-1">
        </label>
      </div>

      <label class="block text-xs text-linoa-muted">
        Título principal (Hero)
        <input v-model="form.heroTitle" type="text" required class="linoa-input mt-1">
      </label>

      <label class="block text-xs text-linoa-muted">
        Introducción (Hero)
        <textarea v-model="form.heroIntro" rows="2" required class="linoa-input mt-1" />
      </label>

      <label class="block text-xs text-linoa-muted">
        Condiciones de entrega confirmadas
        <textarea v-model="form.deliveryConditions" rows="2" required class="linoa-input mt-1" />
      </label>

      <label class="block text-xs text-linoa-muted">
        Estado de políticas legales
        <select v-model="form.policiesStatus" class="linoa-input mt-1">
          <option value="draft">Borrador pendiente de aprobación</option>
          <option value="approved">Aprobadas por el negocio</option>
        </select>
      </label>

      <p v-if="saveError" role="alert" class="text-sm text-red-800">{{ saveError }}</p>

      <button type="submit" :disabled="saving" class="btn-primary">
        {{ saving ? 'Guardando...' : 'Guardar configuración' }}
      </button>
    </form>
  </div>
</template>

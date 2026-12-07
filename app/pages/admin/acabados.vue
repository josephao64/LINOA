<script setup lang="ts">
import type { Finish } from '#shared/domain/types'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const auth = useAuthStore()
const toast = useToast()
const canEdit = computed(() => auth.hasRole(['admin', 'catalog']))

const { data, refresh } = await useFetch<{ items: Finish[] }>('/api/admin/finishes')
const finishes = computed(() => data.value?.items || [])

const form = reactive({ name: '', colorHex: '#D8CABB', active: true })
const errorMsg = ref('')

async function saveFinish() {
  errorMsg.value = ''
  try {
    await $fetch('/api/admin/finishes', {
      method: 'POST',
      body: { ...form }
    })
    toast.show('Acabado guardado.')
    form.name = ''
    await refresh()
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'No se pudo guardar el acabado.'
  }
}

useHead({ title: 'Acabados | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-4xl text-linoa-ink">Acabados</h1>
    <div class="grid gap-8 lg:grid-cols-12">
      <div class="grid gap-3 sm:grid-cols-2 lg:col-span-7">
        <div
          v-for="f in finishes"
          :key="f.id"
          class="flex items-center gap-3 border border-linoa-line bg-linoa-paper p-4"
        >
          <span
            class="h-8 w-8 shrink-0 rounded-full border border-linoa-line"
            :style="{ backgroundColor: f.colorHex }"
          />
          <div>
            <p class="font-medium text-linoa-ink">{{ f.name }}</p>
            <p class="text-xs text-linoa-muted">{{ f.colorHex }} · {{ f.active ? 'Activo' : 'Inactivo' }}</p>
          </div>
        </div>
      </div>

      <form v-if="canEdit" class="linoa-panel space-y-4 lg:col-span-5" @submit.prevent="saveFinish">
        <h2 class="text-2xl text-linoa-ink">Nuevo acabado</h2>
        <label class="block text-xs text-linoa-muted">
          Nombre *
          <input v-model="form.name" required class="linoa-input mt-1">
        </label>
        <label class="block text-xs text-linoa-muted">
          Color referencial (HEX)
          <div class="mt-1 flex items-center gap-3">
            <input v-model="form.colorHex" type="color" class="h-10 w-14 border border-linoa-line p-1">
            <input v-model="form.colorHex" type="text" class="linoa-input">
          </div>
        </label>
        <p v-if="errorMsg" role="alert" class="text-sm text-red-800">{{ errorMsg }}</p>
        <button type="submit" class="btn-primary w-full">Guardar acabado</button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '#shared/domain/types'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const auth = useAuthStore()
const toast = useToast()
const canEdit = computed(() => auth.hasRole(['admin', 'catalog']))

const { data, refresh } = await useFetch<{ items: Collection[] }>('/api/admin/collections')
const collections = computed(() => data.value?.items || [])

const form = reactive({
  id: '',
  slug: '',
  name: '',
  subtitle: '',
  description: '',
  coverImage: '/images/work.webp',
  sortOrder: 1,
  active: true
})
const errorMsg = ref('')

function loadCollection(c: Collection) {
  Object.assign(form, {
    id: c.id,
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle,
    description: c.description,
    coverImage: c.coverImage,
    sortOrder: c.sortOrder,
    active: c.active
  })
}

function resetForm() {
  Object.assign(form, {
    id: '',
    slug: '',
    name: '',
    subtitle: '',
    description: '',
    coverImage: '/images/work.webp',
    sortOrder: collections.value.length + 1,
    active: true
  })
}

async function saveCollection() {
  errorMsg.value = ''
  try {
    await $fetch('/api/admin/collections', {
      method: 'POST',
      body: {
        id: form.id || undefined,
        slug: form.slug.trim(),
        name: form.name.trim(),
        subtitle: form.subtitle.trim(),
        description: form.description.trim(),
        coverImage: form.coverImage.trim(),
        sortOrder: Number(form.sortOrder),
        active: form.active
      }
    })
    toast.show('Colección guardada.')
    resetForm()
    await refresh()
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'No se pudo guardar la colección.'
  }
}

useHead({ title: 'Colecciones | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-4xl text-linoa-ink">Colecciones</h1>
    <div class="grid gap-8 lg:grid-cols-12">
      <div class="space-y-3 lg:col-span-7">
        <div
          v-for="c in collections"
          :key="c.id"
          class="flex items-center justify-between border border-linoa-line bg-linoa-paper p-4"
        >
          <div>
            <p class="font-editorial text-2xl text-linoa-ink">{{ c.name }}</p>
            <p class="text-xs text-linoa-muted">{{ c.subtitle }} · /colecciones/{{ c.slug }} · Orden {{ c.sortOrder }}</p>
          </div>
          <button v-if="canEdit" type="button" class="link-editorial text-xs" @click="loadCollection(c)">
            Editar
          </button>
        </div>
      </div>

      <form v-if="canEdit" class="linoa-panel space-y-4 lg:col-span-5" @submit.prevent="saveCollection">
        <h2 class="text-2xl text-linoa-ink">{{ form.id ? 'Editar colección' : 'Nueva colección' }}</h2>
        <label class="block text-xs text-linoa-muted">
          Slug *
          <input v-model="form.slug" required class="linoa-input mt-1">
        </label>
        <label class="block text-xs text-linoa-muted">
          Nombre comercial *
          <input v-model="form.name" required class="linoa-input mt-1">
        </label>
        <label class="block text-xs text-linoa-muted">
          Subtítulo *
          <input v-model="form.subtitle" required class="linoa-input mt-1">
        </label>
        <label class="block text-xs text-linoa-muted">
          Descripción
          <textarea v-model="form.description" rows="2" class="linoa-input mt-1" />
        </label>
        <label class="block text-xs text-linoa-muted">
          Imagen de portada
          <input v-model="form.coverImage" required class="linoa-input mt-1">
        </label>
        <label class="block text-xs text-linoa-muted">
          Orden
          <input v-model.number="form.sortOrder" type="number" min="0" class="linoa-input mt-1 w-24">
        </label>
        <label class="inline-flex items-center gap-2 text-xs">
          <input v-model="form.active" type="checkbox" class="accent-linoa-ink">
          Activa en catálogo público
        </label>
        <p v-if="errorMsg" role="alert" class="text-sm text-red-800">{{ errorMsg }}</p>
        <div class="flex gap-2">
          <button type="submit" class="btn-primary flex-1">Guardar</button>
          <button v-if="form.id" type="button" class="btn-secondary" @click="resetForm">Cancelar</button>
        </div>
      </form>
    </div>
  </div>
</template>

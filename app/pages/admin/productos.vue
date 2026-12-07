<script setup lang="ts">
import type { AvailabilityStatus, Collection, Finish, Product, ProductStatus } from '#shared/domain/types'
import { formatPriceMinor } from '#shared/domain/pricing'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const auth = useAuthStore()
const toast = useToast()
const canEdit = computed(() => auth.hasRole(['admin', 'catalog']))

const [{ data: productsData, refresh }, { data: colsData }, { data: finsData }] = await Promise.all([
  useFetch<{ items: Product[] }>('/api/admin/products'),
  useFetch<{ items: Collection[] }>('/api/admin/collections'),
  useFetch<{ items: Finish[] }>('/api/admin/finishes')
])

const products = computed(() => productsData.value?.items || [])
const collections = computed(() => colsData.value?.items || [])
const finishes = computed(() => finsData.value?.items || [])

const editingId = ref<string | null>(null)
const formError = ref('')
const uploadError = ref('')
const saving = ref(false)

const form = reactive({
  sku: '',
  slug: '',
  name: '',
  collectionId: 'work',
  description: '',
  material: 'Melamina',
  thicknessMm: '' as string,
  width: '' as string,
  height: '' as string,
  depth: '' as string,
  priceQuetzales: '' as string,
  availability: 'consultar' as AvailabilityStatus,
  status: 'draft' as ProductStatus,
  featured: false,
  isDemo: false,
  finishIds: ['blanco'] as string[],
  imageUrl: '/images/work.webp',
  imageAlt: 'Fotografía de mueble LINOA Studio'
})

function resetForm() {
  editingId.value = null
  formError.value = ''
  uploadError.value = ''
  Object.assign(form, {
    sku: '',
    slug: '',
    name: '',
    collectionId: collections.value[0]?.id || 'work',
    description: '',
    material: 'Melamina',
    thicknessMm: '',
    width: '',
    height: '',
    depth: '',
    priceQuetzales: '',
    availability: 'consultar',
    status: 'draft',
    featured: false,
    isDemo: false,
    finishIds: finishes.value[0] ? [finishes.value[0].id] : [],
    imageUrl: '/images/work.webp',
    imageAlt: 'Fotografía de mueble LINOA Studio'
  })
}

function editProduct(p: Product) {
  editingId.value = p.id
  formError.value = ''
  uploadError.value = ''
  Object.assign(form, {
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    collectionId: p.collectionId,
    description: p.description,
    material: p.material,
    thicknessMm: p.thicknessMm != null ? String(p.thicknessMm) : '',
    width: p.dimensionsCm.width != null ? String(p.dimensionsCm.width) : '',
    height: p.dimensionsCm.height != null ? String(p.dimensionsCm.height) : '',
    depth: p.dimensionsCm.depth != null ? String(p.dimensionsCm.depth) : '',
    priceQuetzales: p.priceMinor != null ? String(p.priceMinor / 100) : '',
    availability: p.availability,
    status: p.status,
    featured: p.featured,
    isDemo: p.isDemo,
    finishIds: [...p.finishIds],
    imageUrl: p.images[0]?.url || '/images/work.webp',
    imageAlt: p.images[0]?.alt || p.name
  })
}

async function handleFileUpload(event: Event) {
  uploadError.value = ''
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const fd = new FormData()
  fd.append('file', file)

  try {
    const res = await $fetch<{ url: string }>('/api/admin/uploads', {
      method: 'POST',
      body: fd
    })
    form.imageUrl = res.url
    toast.show('Imagen subida correctamente.')
  } catch (err: any) {
    uploadError.value = err?.data?.statusMessage || 'Archivo de imagen inválido.'
  } finally {
    input.value = ''
  }
}

async function saveProduct() {
  formError.value = ''
  saving.value = true
  try {
    const priceMinor =
      form.priceQuetzales.trim() === '' ? null : Math.round(Number(form.priceQuetzales) * 100)

    const payload = {
      sku: form.sku.trim(),
      slug: form.slug.trim() || undefined,
      name: form.name.trim(),
      collectionId: form.collectionId,
      description: form.description.trim(),
      material: form.material.trim() || 'Melamina',
      thicknessMm: form.thicknessMm.trim() ? Number(form.thicknessMm) : null,
      dimensionsCm: {
        width: form.width.trim() ? Number(form.width) : null,
        height: form.height.trim() ? Number(form.height) : null,
        depth: form.depth.trim() ? Number(form.depth) : null
      },
      images: [
        {
          id: 'img-primary',
          url: form.imageUrl.trim(),
          alt: form.imageAlt.trim() || form.name.trim(),
          sortOrder: 0,
          approved: true
        }
      ],
      finishIds: form.finishIds,
      customizationRules: {
        enabled: true,
        allowShelfSide: form.collectionId !== 'living',
        limits: null
      },
      priceMinor,
      availability: form.availability,
      stockQty: null,
      tags: [],
      status: form.status,
      featured: form.featured,
      isDemo: form.isDemo
    }

    if (editingId.value) {
      await $fetch(`/api/admin/products/${editingId.value}`, {
        method: 'PATCH',
        body: payload
      })
      toast.show('Producto actualizado.')
    } else {
      await $fetch('/api/admin/products', {
        method: 'POST',
        body: payload
      })
      toast.show('Producto creado.')
      resetForm()
    }
    await refresh()
  } catch (err: any) {
    formError.value = err?.data?.statusMessage || 'No se pudo guardar el producto.'
  } finally {
    saving.value = false
  }
}

useHead({ title: 'Productos | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-4xl text-linoa-ink">Productos</h1>
        <p class="mt-1 text-sm text-linoa-muted">
          Los productos en borrador nunca se muestran en el catálogo público. Dejar el precio vacío muestra «Consultar precio».
        </p>
      </div>
      <button v-if="canEdit" type="button" class="btn-secondary" @click="resetForm">
        Nuevo producto
      </button>
    </div>

    <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div class="overflow-x-auto border border-linoa-line bg-linoa-paper lg:col-span-7">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-linoa-line bg-linoa-ivory text-xs uppercase text-linoa-muted">
            <tr>
              <th class="px-4 py-3">Producto / SKU</th>
              <th class="px-4 py-3">Precio</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3" />
            </tr>
          </thead>
          <tbody class="divide-y divide-linoa-line">
            <tr v-for="p in products" :key="p.id">
              <td class="px-4 py-3">
                <p class="font-medium text-linoa-ink">{{ p.name }}</p>
                <p class="text-xs text-linoa-muted">{{ p.sku }} · /producto/{{ p.slug }}</p>
              </td>
              <td class="px-4 py-3">{{ formatPriceMinor(p.priceMinor) }}</td>
              <td class="px-4 py-3">
                <span
                  class="inline-block border px-2 py-0.5 text-xs"
                  :class="
                    p.status === 'published'
                      ? 'border-linoa-olive text-[#566044]'
                      : 'border-linoa-line text-linoa-muted'
                  "
                >
                  {{ p.status }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  v-if="canEdit"
                  type="button"
                  class="link-editorial text-xs"
                  @click="editProduct(p)"
                >
                  Editar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <form
        v-if="canEdit"
        class="linoa-panel space-y-4 lg:col-span-5"
        @submit.prevent="saveProduct"
      >
        <h2 class="text-2xl text-linoa-ink">
          {{ editingId ? 'Editar producto' : 'Crear producto' }}
        </h2>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-xs text-linoa-muted">
            SKU *
            <input v-model="form.sku" name="sku" required class="linoa-input mt-1">
          </label>
          <label class="block text-xs text-linoa-muted">
            Slug (opcional)
            <input v-model="form.slug" name="slug" placeholder="auto" class="linoa-input mt-1">
          </label>
        </div>

        <label class="block text-xs text-linoa-muted">
          Nombre *
          <input v-model="form.name" name="name" required class="linoa-input mt-1">
        </label>

        <label class="block text-xs text-linoa-muted">
          Colección
          <select v-model="form.collectionId" name="collectionId" class="linoa-input mt-1">
            <option v-for="c in collections" :key="c.id" :value="c.id">
              {{ c.name }} ({{ c.subtitle }})
            </option>
          </select>
        </label>

        <label class="block text-xs text-linoa-muted">
          Descripción *
          <textarea v-model="form.description" name="description" required rows="3" class="linoa-input mt-1" />
        </label>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-xs text-linoa-muted">
            Precio GTQ (vacío = Consultar)
            <input
              v-model="form.priceQuetzales"
              name="priceQuetzales"
              type="number"
              min="0"
              step="0.01"
              placeholder="Sin precio"
              class="linoa-input mt-1"
            >
          </label>
          <label class="block text-xs text-linoa-muted">
            Grosor (mm)
            <input v-model="form.thicknessMm" type="number" min="1" max="100" class="linoa-input mt-1">
          </label>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <label class="block text-xs text-linoa-muted">
            Ancho cm
            <input v-model="form.width" type="number" min="1" max="500" class="linoa-input mt-1">
          </label>
          <label class="block text-xs text-linoa-muted">
            Alto cm
            <input v-model="form.height" type="number" min="1" max="500" class="linoa-input mt-1">
          </label>
          <label class="block text-xs text-linoa-muted">
            Fondo cm
            <input v-model="form.depth" type="number" min="1" max="500" class="linoa-input mt-1">
          </label>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-xs text-linoa-muted">
            Disponibilidad
            <select v-model="form.availability" class="linoa-input mt-1">
              <option value="consultar">Consultar</option>
              <option value="bajo_pedido">Bajo pedido</option>
              <option value="disponible">Disponible</option>
              <option value="agotado">Agotado</option>
            </select>
          </label>
          <label class="block text-xs text-linoa-muted">
            Estado de publicación
            <select v-model="form.status" name="status" class="linoa-input mt-1">
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
              <option value="archived">Archivado</option>
            </select>
          </label>
        </div>

        <div class="space-y-2">
          <label class="block text-xs text-linoa-muted">
            Imagen principal (ruta /images/, /uploads/ o HTTPS)
            <input v-model="form.imageUrl" required class="linoa-input mt-1">
          </label>
          <label class="block text-xs text-linoa-muted">
            Subir imagen (WebP, JPEG o PNG, máx. 5 MB)
            <input
              type="file"
              accept="image/webp,image/jpeg,image/png"
              class="mt-1 block w-full text-xs"
              @change="handleFileUpload"
            >
          </label>
          <p v-if="uploadError" role="alert" data-testid="upload-error" class="text-xs text-red-800">
            {{ uploadError }}
          </p>
        </div>

        <div>
          <span class="block text-xs text-linoa-muted">Acabados habilitados</span>
          <div class="mt-1.5 flex flex-wrap gap-3">
            <label
              v-for="f in finishes"
              :key="f.id"
              class="inline-flex items-center gap-1.5 text-xs text-linoa-ink"
            >
              <input v-model="form.finishIds" type="checkbox" :value="f.id" class="accent-linoa-ink">
              {{ f.name }}
            </label>
          </div>
        </div>

        <div class="flex flex-wrap gap-4 pt-1">
          <label class="inline-flex items-center gap-2 text-xs text-linoa-ink">
            <input v-model="form.featured" type="checkbox" class="accent-linoa-ink">
            Destacado en inicio
          </label>
          <label class="inline-flex items-center gap-2 text-xs text-linoa-ink">
            <input v-model="form.isDemo" type="checkbox" class="accent-linoa-ink">
            Marcar como referencia demo
          </label>
        </div>

        <p v-if="formError" role="alert" data-testid="product-form-error" class="text-sm text-red-800">
          {{ formError }}
        </p>

        <button type="submit" data-testid="save-product" :disabled="saving" class="btn-primary w-full">
          {{ saving ? 'Guardando...' : 'Guardar producto' }}
        </button>
      </form>
    </div>
  </div>
</template>

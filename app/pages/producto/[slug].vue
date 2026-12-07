<script setup lang="ts">
import type { Collection, Finish, Product, PublicSettings } from '#shared/domain/types'
import { formatAvailability, formatDimensions } from '#shared/domain/pricing'

const route = useRoute()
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
const initialMode = computed<'pedido_estandar' | 'medidas_diferentes'>(() =>
  route.query.modo === 'medidas' ? 'medidas_diferentes' : 'pedido_estandar'
)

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

        <ProductOrderPanel
          :product="product"
          :finishes="finishes"
          :whatsapp-phone="settings?.whatsappPhone"
          :initial-mode="initialMode"
        >
          <template #availability>
            <p class="text-sm text-linoa-muted">
              {{ formatAvailability(product.availability) }}
            </p>
          </template>
        </ProductOrderPanel>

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

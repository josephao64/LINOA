<script setup lang="ts">
import type { Collection, Finish, Product } from '#shared/domain/types'
import type { CatalogFilterModel } from './ProductFilters.vue'

const props = defineProps<{
  collectionSlug?: string
}>()

const route = useRoute()
const router = useRouter()

const filters = ref<CatalogFilterModel>({
  q: String(route.query.q || ''),
  finish: String(route.query.finish || ''),
  price: String(route.query.price || ''),
  availability: String(route.query.availability || ''),
  maxWidth: String(route.query.maxWidth || '')
})

const page = ref<number>(Math.max(1, Number(route.query.page || 1)))

watch(
  () => route.query,
  (q) => {
    filters.value = {
      q: String(q.q || ''),
      finish: String(q.finish || ''),
      price: String(q.price || ''),
      availability: String(q.availability || ''),
      maxWidth: String(q.maxWidth || '')
    }
    page.value = Math.max(1, Number(q.page || 1))
  }
)

function syncFiltersToUrl(next: CatalogFilterModel, nextPage = 1) {
  filters.value = next
  page.value = nextPage
  const query: Record<string, string> = {}
  if (next.q.trim()) query.q = next.q.trim()
  if (next.finish) query.finish = next.finish
  if (next.price) query.price = next.price
  if (next.availability) query.availability = next.availability
  if (next.maxWidth) query.maxWidth = next.maxWidth
  if (nextPage > 1) query.page = String(nextPage)
  router.replace({ query })
}

function resetFilters() {
  syncFiltersToUrl({ q: '', finish: '', price: '', availability: '', maxWidth: '' }, 1)
}

const [{ data: collectionsData }, { data: finishesData }] = await Promise.all([
  useFetch<{ items: Collection[] }>('/api/collections'),
  useFetch<{ items: Finish[] }>('/api/finishes')
])

const collections = computed(() => collectionsData.value?.items || [])
const finishes = computed(() => finishesData.value?.items || [])
const activeCollection = computed(() =>
  props.collectionSlug
    ? collections.value.find((c) => c.slug === props.collectionSlug) || null
    : null
)

const queryParams = computed(() => ({
  collection: props.collectionSlug || undefined,
  q: filters.value.q.trim() || undefined,
  finish: filters.value.finish || undefined,
  price: filters.value.price || undefined,
  availability: filters.value.availability || undefined,
  maxWidth: filters.value.maxWidth ? Number(filters.value.maxWidth) : undefined,
  page: page.value,
  limit: 12
}))

const { data: productsData, pending, error, refresh } = await useFetch<{
  items: Product[]
  total: number
  page: number
  totalPages: number
}>('/api/products', {
  query: queryParams,
  watch: [queryParams]
})

const products = computed(() => productsData.value?.items || [])
const total = computed(() => productsData.value?.total || 0)
const totalPages = computed(() => productsData.value?.totalPages || 1)
const collectionNameMap = computed(() => new Map(collections.value.map((c) => [c.id, c.name])))

useSeoMeta({
  title: () =>
    activeCollection.value
      ? `${activeCollection.value.name} — ${activeCollection.value.subtitle} | LINOA Studio`
      : 'Colecciones | LINOA Studio',
  description: () =>
    activeCollection.value?.description ||
    'Explora muebles de melamina minimalistas: escritorios, tocadores vanity y soluciones de organización.'
})
</script>

<template>
  <section class="linoa-container pb-20 pt-10 md:pt-14">
    <nav aria-label="Ruta de navegación" class="mb-4 text-xs text-linoa-muted">
      <NuxtLink to="/" class="hover:text-linoa-ink">Inicio</NuxtLink>
      <span class="mx-2">/</span>
      <NuxtLink v-if="activeCollection" to="/colecciones" class="hover:text-linoa-ink">
        Colecciones
      </NuxtLink>
      <span v-else class="text-linoa-ink">Colecciones</span>
      <template v-if="activeCollection">
        <span class="mx-2">/</span>
        <span class="text-linoa-ink">{{ activeCollection.name }}</span>
      </template>
    </nav>

    <div class="mb-7">
      <h1 class="text-4xl text-linoa-ink md:text-6xl" data-reveal="mask">
        {{ activeCollection ? activeCollection.subtitle : 'Nuestras colecciones' }}
      </h1>
      <p class="mt-3 max-w-2xl text-base text-linoa-muted" data-reveal="rise" data-reveal-delay="1">
        {{
          activeCollection?.description ||
          'Descubre muebles de melamina que combinan funcionalidad, calidez y líneas limpias.'
        }}
      </p>
    </div>

    <!-- Pestañas de colección -->
    <div class="catalog-tabs" role="navigation" aria-label="Filtrar por colección">
      <NuxtLink
        to="/colecciones"
        :aria-current="!collectionSlug ? 'page' : undefined"
      >
        Todas
      </NuxtLink>
      <NuxtLink
        v-for="col in collections"
        :key="col.id"
        :to="`/colecciones/${col.slug}`"
        :aria-current="collectionSlug === col.slug ? 'page' : undefined"
      >
        {{ col.subtitle }}
      </NuxtLink>
    </div>

    <!-- Filtros -->
    <ProductFilters
      :model-value="filters"
      :finishes="finishes"
      @update:model-value="syncFiltersToUrl($event, 1)"
      @reset="resetFilters"
    />

    <div class="my-5 flex items-center justify-between text-xs text-linoa-muted">
      <p data-testid="catalog-count" role="status" aria-live="polite">
        {{ total }} {{ total === 1 ? 'producto encontrado' : 'productos encontrados' }}
      </p>
    </div>

    <!-- Estados -->
    <div v-if="error" class="linoa-panel text-center">
      <p class="text-sm text-linoa-ink">No pudimos cargar el catálogo en este momento.</p>
      <button type="button" class="btn-secondary mt-4" @click="refresh()">Reintentar</button>
    </div>

    <div v-else-if="pending" aria-busy="true" aria-label="Cargando catálogo" class="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="n in 3"
        :key="n"
        class="min-w-0"
      >
        <div class="aspect-[1.15/1] bg-linoa-sand/70" />
        <div class="mt-3 h-4 w-24 bg-linoa-sand/70" />
        <div class="mt-2 h-7 w-48 bg-linoa-sand/70" />
      </div>
    </div>

    <div v-else-if="products.length" class="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        :collection-name="collectionNameMap.get(product.collectionId)"
      />
    </div>

    <EmptyState
      v-else
      title="No encontramos coincidencias"
      description="Prueba limpiar los filtros o buscar con otros términos."
    >
      <button type="button" class="btn-secondary mt-5" @click="resetFilters">
        Ver todos los muebles
      </button>
    </EmptyState>

    <!-- Paginación -->
    <div v-if="totalPages > 1" class="mt-12 flex items-center justify-center gap-3">
      <button
        type="button"
        class="btn-ghost"
        :disabled="page <= 1"
        @click="syncFiltersToUrl(filters, page - 1)"
      >
        Anterior
      </button>
      <span class="text-sm text-linoa-muted">Página {{ page }} de {{ totalPages }}</span>
      <button
        type="button"
        class="btn-ghost"
        :disabled="page >= totalPages"
        @click="syncFiltersToUrl(filters, page + 1)"
      >
        Siguiente
      </button>
    </div>

    <!-- Invitación a cotizar idea propia -->
    <div class="mt-14 border border-linoa-line bg-linoa-ivory p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
      <div>
        <h2 class="font-editorial text-2xl text-linoa-ink md:text-3xl">
          ¿Prefieres un diseño propio o medidas especiales?
        </h2>
        <p class="mt-2 max-w-xl text-sm text-linoa-muted">
          Puedes pedir cualquier mueble tal cual por WhatsApp, abrir su ficha para cotizarlo con medidas diferentes o enviarnos tu propia idea desde cero.
        </p>
      </div>
      <div class="mt-4 shrink-0 md:mt-0">
        <NuxtLink to="/cotizar-idea" class="btn-primary">
          Cotizar tu propia idea
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

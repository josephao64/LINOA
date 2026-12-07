<script setup lang="ts">
import type { Collection, Product, PublicSettings } from '#shared/domain/types'

const [{ data: settings }, { data: collectionsData }, { data: featuredData }] = await Promise.all([
  useFetch<PublicSettings>('/api/settings/public'),
  useFetch<{ items: Collection[] }>('/api/collections'),
  useFetch<{ items: Product[] }>('/api/products', { query: { featured: 'true', limit: 6 } })
])

const collections = computed(() => collectionsData.value?.items || [])
const featuredProducts = computed(() => featuredData.value?.items || [])
const collectionNameMap = computed(
  () => new Map(collections.value.map((c) => [c.id, c.name]))
)

const ribbonItems = [
  'Simplicidad',
  'Funcionalidad',
  'Calidez',
  'Minimalismo',
  'Melamina de diseño',
  'Jalapa, Guatemala'
]

const craftSteps = [
  {
    title: 'Pide un mueble ya hecho',
    description: 'Elige cualquier modelo del catálogo en su formato estándar y haz tu pedido directo por WhatsApp (+502 5230-4656).',
    ctaLabel: 'Ver catálogo',
    ctaTo: '/colecciones'
  },
  {
    title: 'Cotiza con medidas diferentes',
    description: '¿Te gustó un diseño pero lo necesitas más ancho, alto o compacto? Ajusta medidas en el configurador 2D y cotízalo.',
    ctaLabel: 'Adaptar un modelo',
    ctaTo: '/colecciones'
  },
  {
    title: 'Cotiza tu propia idea',
    description: 'Descríbenos el mueble de melamina que imaginas desde cero, sus medidas aproximadas y acabado para cotizarlo por WhatsApp.',
    ctaLabel: 'Cotizar mi idea',
    ctaTo: '/cotizar-idea'
  }
]

useSeoMeta({
  title: 'LINOA Studio | La elegancia de lo simple',
  description:
    'Muebles de melamina con diseño minimalista, elegante y funcional en Jalapa, Guatemala. Descubre escritorios, tocadores y organización.'
})
</script>

<template>
  <div>
    <!-- Presentación de marca al inicio -->
    <BrandPresentation />

    <!-- Hero editorial revelado al desplazarse -->
    <HeroEditorial
      :title="settings?.heroTitle || 'Espacios que inspiran.'"
      :intro="
        settings?.heroIntro ||
        'Muebles de melamina con diseño minimalista, elegante y funcional para transformar tus espacios.'
      "
      :location-label="settings?.locationLabel"
    />

    <!-- Banda cinética de valores de marca -->
    <div class="values-ribbon" aria-hidden="true">
      <div class="values-ribbon__track">
        <span v-for="(item, idx) in [...ribbonItems, ...ribbonItems]" :key="`${item}-${idx}`" class="values-ribbon__item">
          <span>{{ item }}</span>
          <span class="values-ribbon__dot" />
        </span>
      </div>
    </div>

    <!-- Colecciones -->
    <section id="colecciones-inicio" class="linoa-container py-16 md:py-24">
      <div class="section-heading">
        <h2 class="text-4xl text-linoa-ink md:text-5xl" data-reveal="mask">Nuestras colecciones</h2>
        <p class="max-w-sm text-sm text-linoa-muted md:text-base" data-reveal="rise" data-reveal-delay="1">
          Diseños que se adaptan a tu espacio y acompañan tus rutinas.
        </p>
      </div>
      <span class="linoa-rule mb-10" data-reveal="rule" aria-hidden="true" />

      <div class="grid gap-7 md:grid-cols-3">
        <div
          v-for="(col, idx) in collections"
          :key="col.id"
          data-reveal="rise"
          :data-reveal-delay="idx === 0 ? undefined : String(Math.min(idx, 3))"
        >
          <CollectionCard :collection="col" />
        </div>
      </div>
    </section>

    <!-- Filosofía -->
    <section class="mx-auto grid max-w-hero bg-linoa-sand lg:grid-cols-2">
      <div class="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[480px]" data-reveal="wipe">
        <img
          src="/images/detail.webp"
          alt="Detalle minimalista de superficie y entrepaño de melamina"
          loading="lazy"
          width="900"
          height="700"
          class="manifesto-photo__img h-full w-full object-cover"
        >
        <span class="image-caption">Referencia conceptual</span>
      </div>
      <div class="flex flex-col justify-center px-5 py-12 md:px-14 lg:py-20">
        <h2 class="text-4xl text-linoa-ink md:text-5xl" data-reveal="mask">
          La elegancia<br>de lo simple.
        </h2>
        <p class="mt-6 max-w-md text-base text-linoa-ink md:text-lg" data-reveal="rise" data-reveal-delay="1">
          Diseñamos muebles que ayudan a ordenar tu espacio y hacen más cómodas tus rutinas.
        </p>
        <span class="linoa-rule mt-7 bg-[#B9A58D]" data-reveal="rule" data-reveal-delay="1" aria-hidden="true" />
        <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-linoa-ink">
          <span data-reveal="rise" data-reveal-delay="1">Simplicidad</span>
          <span data-reveal="rise" data-reveal-delay="2">Funcionalidad</span>
          <span data-reveal="rise" data-reveal-delay="3">Calidez</span>
          <span data-reveal="rise" data-reveal-delay="4">Minimalismo</span>
        </div>
        <div class="mt-7" data-reveal="rise" data-reveal-delay="3">
          <NuxtLink to="/nosotros" class="link-editorial">Conoce nuestra filosofía</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Proceso de cotización en 3 pasos -->
    <section class="linoa-container py-16 md:py-24">
      <div class="section-heading">
        <h2 class="text-4xl text-linoa-ink md:text-5xl" data-reveal="mask">Cómo funciona</h2>
        <p class="max-w-sm text-sm text-linoa-muted md:text-base" data-reveal="rise" data-reveal-delay="1">
          De la inspiración a tu cotización personalizada en tres pasos claros.
        </p>
      </div>

      <ol class="craft-steps">
        <li
          v-for="(step, idx) in craftSteps"
          :key="step.title"
          class="craft-step"
          data-reveal="rise"
          :data-reveal-delay="idx === 0 ? undefined : String(idx)"
        >
          <span class="craft-step__accent" data-reveal="rule" :data-reveal-delay="String(idx + 1)" aria-hidden="true" />
          <h3 class="craft-step__title">{{ step.title }}</h3>
          <p class="craft-step__desc">{{ step.description }}</p>
          <div class="mt-4">
            <NuxtLink :to="step.ctaTo" class="link-editorial">{{ step.ctaLabel }}</NuxtLink>
          </div>
        </li>
      </ol>
    </section>

    <!-- Destacados -->
    <section class="linoa-container pb-16 pt-4 md:pb-24">
      <div class="section-heading">
        <h2 class="text-4xl text-linoa-ink md:text-5xl" data-reveal="mask">Diseños destacados</h2>
        <div data-reveal="rise" data-reveal-delay="1">
          <NuxtLink to="/colecciones" class="link-editorial">Ver catálogo completo</NuxtLink>
        </div>
      </div>
      <span class="linoa-rule mb-10" data-reveal="rule" aria-hidden="true" />

      <div v-if="featuredProducts.length" class="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="(product, idx) in featuredProducts"
          :key="product.id"
          data-reveal="rise"
          :data-reveal-delay="idx % 3 === 0 ? undefined : String(idx % 3)"
        >
          <ProductCard
            :product="product"
            :collection-name="collectionNameMap.get(product.collectionId)"
          />
        </div>
      </div>
      <EmptyState
        v-else
        title="Próximamente nuevos diseños"
        description="Nuestro catálogo oficial se está actualizando. Escríbenos para consultar opciones a medida."
        cta-label="Contactar"
        cta-to="/contacto"
      />

      <p class="mt-7 text-xs text-linoa-muted" data-reveal="rise">
        Nota: Las fotografías y modelos marcados como referencia demo son ilustrativos. Consulta especificaciones, acabados y precios confirmados al solicitar tu cotización.
      </p>
    </section>

    <!-- CTA final con marco arquitectónico dorado -->
    <section class="bg-linoa-ivory px-5 py-16 md:py-24">
      <div class="linoa-container">
        <div class="cta-frame mx-auto max-w-3xl text-center" data-reveal="frame">
          <span class="cta-frame__corner cta-frame__corner--tl" aria-hidden="true" />
          <span class="cta-frame__corner cta-frame__corner--tr" aria-hidden="true" />
          <span class="cta-frame__corner cta-frame__corner--bl" aria-hidden="true" />
          <span class="cta-frame__corner cta-frame__corner--br" aria-hidden="true" />

          <h2 class="text-4xl text-linoa-ink md:text-5xl" data-reveal="mask">Tu espacio, tu estilo.</h2>
          <p class="mx-auto mt-4 max-w-lg text-base text-linoa-muted" data-reveal="rise" data-reveal-delay="1">
            Explora nuestras colecciones, configura medidas y acabados, y solicita una cotización sin compromiso.
          </p>
          <div class="mt-8 flex flex-wrap justify-center gap-3.5" data-reveal="rise" data-reveal-delay="2">
            <NuxtLink to="/colecciones" class="btn-primary">Explorar muebles</NuxtLink>
            <NuxtLink to="/cotizar-idea" class="btn-secondary">Cotizar tu propia idea</NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

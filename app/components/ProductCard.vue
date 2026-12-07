<script setup lang="ts">
import type { Product } from '#shared/domain/types'
import { formatAvailability, formatPriceMinor } from '#shared/domain/pricing'

const props = defineProps<{
  product: Product
  collectionName?: string
}>()

const imageFailed = ref(false)
watch(() => props.product.images[0]?.url, () => { imageFailed.value = false })
const primaryImage = computed(() => props.product.images[0])
const formattedPrice = computed(() => formatPriceMinor(props.product.priceMinor))
const availabilityLabel = computed(() => formatAvailability(props.product.availability))
</script>

<template>
  <article class="product-card flex flex-col">
    <NuxtLink
      :to="`/producto/${product.slug}`"
      class="product-card__image"
      :aria-label="`Ver ${product.name}`"
    >
      <img
        v-if="primaryImage && !imageFailed"
        :src="primaryImage.url"
        :alt="primaryImage.alt || product.name"
        loading="lazy"
        width="640"
        height="560"
        class="h-full w-full object-cover"
        @error="imageFailed = true"
      >
      <span v-if="!primaryImage || imageFailed" class="flex h-full items-center justify-center p-6 text-center text-sm text-linoa-muted">Fotografía por confirmar</span>
      <span
        v-if="product.isDemo || primaryImage?.conceptual"
        class="absolute left-2.5 top-2.5 bg-linoa-paper px-2 py-0.5 text-[11px] text-linoa-ink"
      >
        {{ product.isDemo ? 'Referencia demo' : 'Referencia conceptual' }}
      </span>
    </NuxtLink>

    <div class="product-card__body">
      <div class="product-card__meta">
        <span>{{ collectionName || 'LINOA Studio' }}</span>
        <span>{{ availabilityLabel }}</span>
      </div>

      <h3 class="mt-1 font-editorial text-2xl leading-snug text-linoa-ink md:text-[26px]">
        <NuxtLink :to="`/producto/${product.slug}`" class="hover:text-[#795B2D]">
          {{ product.name }}
        </NuxtLink>
      </h3>

      <p class="mt-1.5 text-sm font-medium text-linoa-ink">
        {{ formattedPrice }}
      </p>

      <div class="mt-auto pt-3">
        <NuxtLink :to="`/producto/${product.slug}`" class="link-editorial">
          Ver producto
        </NuxtLink>
      </div>
    </div>
  </article>
</template>

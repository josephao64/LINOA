<script setup lang="ts">
import type { Collection } from '#shared/domain/types'

defineProps<{
  collection: Collection
}>()
</script>

<template>
  <NuxtLink
    :to="`/colecciones/${collection.slug}`"
    class="collection-card block"
  >
    <div class="collection-card__image">
      <img
        :src="collection.coverImage"
        :alt="`${collection.name} — ${collection.subtitle}`"
        loading="lazy"
        width="800"
        height="680"
        class="h-full w-full object-cover"
      >
    </div>
    <div class="collection-card__meta">
      <div>
        <h3 class="font-editorial text-2xl text-linoa-ink md:text-[28px]">
          {{ collection.name }}
        </h3>
        <p class="mt-1 text-sm text-linoa-muted">
          {{ collection.subtitle }}
        </p>
      </div>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 19 19 5M5 5h14v14" /></svg>
    </div>
  </NuxtLink>
</template>

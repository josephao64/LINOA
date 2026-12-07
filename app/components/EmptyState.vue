<script setup lang="ts">
defineProps<{
  title: string
  description: string
  ctaLabel?: string
  ctaTo?: string
}>()
</script>

<template>
  <div class="border border-linoa-line bg-linoa-ivory px-6 py-12 text-center">
    <h3 class="font-editorial text-2xl text-linoa-ink md:text-3xl">{{ title }}</h3>
    <p class="mx-auto mt-3 max-w-md text-sm text-linoa-muted">{{ description }}</p>
    <div v-if="ctaLabel && ctaTo" class="mt-6">
      <NuxtLink :to="ctaTo" class="btn-primary">{{ ctaLabel }}</NuxtLink>
    </div>
    <slot />
  </div>
</template>

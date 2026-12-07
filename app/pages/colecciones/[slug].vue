<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
</script>

<template>
  <CatalogView :collection-slug="slug" />
</template>

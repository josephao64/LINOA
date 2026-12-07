<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error?.statusCode === 404)
</script>

<template>
  <NuxtLayout name="default">
    <section class="linoa-container py-20 text-center md:py-28">
      <p class="text-xs uppercase tracking-[0.14em] text-linoa-muted">
        Error {{ error.statusCode || 404 }}
      </p>
      <h1 class="mt-4 text-4xl md:text-6xl">
        {{ is404 ? 'Página no encontrada.' : 'Algo no salió como esperábamos.' }}
      </h1>
      <p class="mx-auto mt-5 max-w-md text-base text-linoa-muted">
        {{
          is404
            ? 'El mueble o la ruta que buscas no está disponible o cambió de dirección.'
            : error.statusMessage || 'Intenta regresar al inicio o explorar nuestras colecciones.'
        }}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <NuxtLink to="/colecciones" class="btn-primary">Explorar catálogo</NuxtLink>
        <NuxtLink to="/" class="btn-secondary">Volver al inicio</NuxtLink>
      </div>
    </section>
  </NuxtLayout>
</template>

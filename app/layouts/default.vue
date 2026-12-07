<script setup lang="ts">
const { message, visible } = useToast()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-linoa-paper text-linoa-ink">
    <a href="#main" class="skip-link">Ir al contenido</a>
    <AppHeader />
    <main id="main" tabindex="-1" class="flex-1 focus:outline-none">
      <slot />
    </main>
    <AppFooter />

    <ProductQuickModal />

    <div
      role="status"
      aria-live="polite"
      class="linoa-toast pointer-events-none fixed bottom-5 right-5 z-50 max-w-[calc(100%-40px)] bg-linoa-ink px-5 py-3 text-sm text-linoa-ivory transition-opacity duration-200"
      :class="visible ? 'opacity-100' : 'opacity-0'"
    >
      {{ message }}
    </div>
  </div>
</template>

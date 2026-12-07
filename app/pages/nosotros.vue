<script setup lang="ts">
useSeoMeta({
  title: 'Nuestra filosofía | LINOA Studio',
  description: 'Simplicidad, funcionalidad y calidez. Conoce el origen y los valores de LINOA Studio en Jalapa, Guatemala.'
})
</script>

<template>
  <div>
    <section class="linoa-container pb-16 pt-10 md:pt-14">
      <nav aria-label="Ruta de navegación" class="mb-4 text-xs text-linoa-muted">
        <NuxtLink to="/" class="hover:text-linoa-ink">Inicio</NuxtLink>
        <span class="mx-2">/</span>
        <span class="text-linoa-ink">Nosotros</span>
      </nav>

      <h1 class="text-4xl text-linoa-ink md:text-6xl" data-reveal="mask">Nuestra filosofía</h1>
      <p class="mt-3 max-w-xl text-base text-linoa-muted" data-reveal="rise" data-reveal-delay="1">
        Simplicidad, funcionalidad y calidez desde Jalapa, Guatemala.
      </p>

      <div class="mt-10 grid bg-linoa-sand lg:grid-cols-2">
        <div class="relative aspect-[4/3] overflow-hidden lg:aspect-auto" data-reveal="wipe">
          <img
            src="/images/hero.webp"
            alt="Referencia conceptual de muebles de melamina en un espacio iluminado"
            width="1229" height="787" loading="lazy"
            class="h-full w-full object-cover"
          >
          <span class="image-caption">Referencia conceptual</span>
        </div>
        <div class="flex flex-col justify-center p-8 md:p-14">
          <h2 class="text-3xl text-linoa-ink md:text-4xl" data-reveal="mask">Diseñamos para tu día a día.</h2>
          <p class="mt-5 text-base text-linoa-ink" data-reveal="rise" data-reveal-delay="1">
            Desde Jalapa, creamos muebles de melamina con diseño minimalista para transformar tus espacios con estilo, orden y practicidad.
          </p>
          <p class="mt-4 text-base text-linoa-muted" data-reveal="rise" data-reveal-delay="2">
            Creemos en las líneas limpias, los tonos neutros y los acabados sobrios que acompañan tus rutinas de trabajo, cuidado personal y hogar.
          </p>
          <span class="linoa-rule mt-7 bg-[#B9A58D]" data-reveal="rule" data-reveal-delay="2" aria-hidden="true" />
          <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-linoa-ink">
            <span data-reveal="rise" data-reveal-delay="1">Minimalismo</span>
            <span data-reveal="rise" data-reveal-delay="2">Elegancia</span>
            <span data-reveal="rise" data-reveal-delay="3">Funcionalidad</span>
            <span data-reveal="rise" data-reveal-delay="4">Calidez</span>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-linoa-ivory px-5 py-16 text-center">
      <div class="cta-frame mx-auto max-w-2xl" data-reveal="frame">
        <span class="cta-frame__corner cta-frame__corner--tl" aria-hidden="true" />
        <span class="cta-frame__corner cta-frame__corner--tr" aria-hidden="true" />
        <span class="cta-frame__corner cta-frame__corner--bl" aria-hidden="true" />
        <span class="cta-frame__corner cta-frame__corner--br" aria-hidden="true" />
        <h2 class="text-3xl text-linoa-ink md:text-4xl" data-reveal="mask">Tu espacio, tu estilo.</h2>
        <p class="mx-auto mt-3 max-w-md text-sm text-linoa-muted" data-reveal="rise" data-reveal-delay="1">
          Explora nuestras colecciones y solicita una cotización personalizada.
        </p>
        <div class="mt-6" data-reveal="rise" data-reveal-delay="2">
          <NuxtLink to="/colecciones" class="btn-primary">Explorar colecciones</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string; intro: string; locationLabel?: string }>()
</script>

<template>
  <section id="linoa-design" class="hero-editorial" aria-labelledby="hero-title">
    <div class="hero-editorial__layout">
      <div class="hero-editorial__copy">
        <h1 id="hero-title" class="hero-editorial__title" data-reveal="mask">
          <span class="sr-only">LINOA Studio. </span>{{ title || 'Espacios que inspiran.' }}
        </h1>
        <span class="linoa-rule linoa-rule--gold mt-7 max-w-[72px]" data-reveal="rule" data-reveal-delay="1" aria-hidden="true" />
        <p class="hero-editorial__intro" data-reveal="rise" data-reveal-delay="1">
          {{ intro }}
        </p>
        <div class="hero-editorial__actions" data-reveal="rise" data-reveal-delay="2">
          <NuxtLink to="/colecciones" class="btn-primary">Explorar colecciones</NuxtLink>
          <NuxtLink to="/cotizar-idea" class="link-editorial">Cotizar tu propia idea</NuxtLink>
        </div>
        <p class="hero-editorial__location" data-reveal="rise" data-reveal-delay="3">
          Diseño desde {{ locationLabel || 'Jalapa, Guatemala' }}
        </p>
      </div>
      <figure class="hero-editorial__figure" data-reveal="curtain">
        <img
          src="/images/hero.webp"
          alt="Referencia conceptual de un escritorio y un tocador blancos de melamina en un interior con luz natural"
          width="1229"
          height="787"
          fetchpriority="high"
          class="hero-editorial__image hero-editorial__image--parallax"
        >
        <figcaption class="image-caption">Referencia conceptual</figcaption>
      </figure>
    </div>
    <div class="hero-editorial__foot linoa-container" data-reveal="rise">
      <p>La elegancia de lo simple</p>
      <a href="#colecciones-inicio" class="link-editorial">
        <span>Descubrir colecciones</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M12 4v16m-6-6 6 6 6-6" />
        </svg>
      </a>
    </div>
  </section>
</template>

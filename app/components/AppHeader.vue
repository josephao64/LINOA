<script setup lang="ts">
const cart = useQuoteCartStore()
const route = useRoute()
const router = useRouter()
const mobileOpen = ref(false)
const searchOpen = ref(false)
const searchText = ref('')
const panelMotion = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const searchButton = ref<HTMLButtonElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)

onMounted(() => cart.hydrate())
watch(() => route.fullPath, () => { mobileOpen.value = false; searchOpen.value = false })

async function toggleSearch(event: MouseEvent) {
  panelMotion.value = event.detail > 0
  searchOpen.value = !searchOpen.value
  mobileOpen.value = false
  if (searchOpen.value) { await nextTick(); searchInput.value?.focus() }
}
function toggleMenu(event: MouseEvent) {
  panelMotion.value = event.detail > 0
  mobileOpen.value = !mobileOpen.value
  searchOpen.value = false
}
function closePanels(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (searchOpen.value) { searchOpen.value = false; searchButton.value?.focus(); event.preventDefault() }
  else if (mobileOpen.value) { mobileOpen.value = false; menuButton.value?.focus(); event.preventDefault() }
}
function submitSearch() {
  const q = searchText.value.trim()
  searchOpen.value = false
  router.push(q ? { path: '/colecciones', query: { q } } : '/colecciones')
}
const navLinks = [
  { label: 'Inicio', to: '/' },
  { label: 'Colecciones', to: '/colecciones' },
  { label: 'Tu idea', to: '/cotizar-idea' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Contacto', to: '/contacto' }
]
function isCurrent(to: string) {
  return to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(to + '/')
}
</script>

<template>
  <div class="bg-linoa-ink px-4 py-2 text-center text-xs text-linoa-ivory">
    Desde Jalapa, Guatemala <span class="mx-2 text-linoa-gold" aria-hidden="true">·</span> La elegancia de lo simple
  </div>
  <header :data-motion="panelMotion ? 'pointer' : 'keyboard'" class="site-header sticky top-0 z-30 border-b border-linoa-line bg-linoa-paper" @keydown="closePanels">
    <div class="linoa-container flex items-center justify-between gap-2 py-3 md:gap-4 md:py-4">
      <div class="flex min-w-0 items-center gap-2">
        <button ref="menuButton" type="button" class="icon-button md:hidden" :aria-expanded="mobileOpen" aria-controls="mobile-nav" :aria-label="mobileOpen ? 'Cerrar menú principal' : 'Abrir menú principal'" @click="toggleMenu">
          <svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path v-if="!mobileOpen" d="M4 7h16M4 12h16M4 17h16" /><path v-else d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <NuxtLink to="/" aria-label="LINOA Studio, inicio" class="inline-flex min-h-11 shrink-0 items-center">
          <img src="/images/logo.png" alt="LINOA Studio" width="132" height="61" class="h-10 w-auto object-contain sm:h-12 md:h-[54px]">
        </NuxtLink>
      </div>
      <nav aria-label="Navegación principal" class="hidden items-center gap-7 text-sm md:flex">
        <NuxtLink v-for="item in navLinks" :key="item.to" :to="item.to" :aria-current="isCurrent(item.to) ? 'page' : undefined" class="header-nav-link" :class="{ 'header-nav-link--current': isCurrent(item.to) }">{{ item.label }}</NuxtLink>
      </nav>
      <div class="flex shrink-0 items-center gap-1 md:gap-4">
        <button ref="searchButton" type="button" class="icon-button" aria-label="Buscar en catálogo" aria-controls="header-search-panel" :aria-expanded="searchOpen" @click="toggleSearch">
          <svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </button>
        <NuxtLink to="/cotizar" class="inline-flex min-h-11 items-center gap-2 text-sm" aria-label="Cesta de cotizaciones">
          <svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h16l1 14H3L4 7zM8 9V6a4 4 0 018 0v3" /></svg>
          <span class="hidden lg:inline">Cotización</span>
          <span data-testid="cart-count" class="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-linoa-ivory px-1.5 text-xs tabular-nums">{{ cart.totalQuantity }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Barra dorada de progreso al hacer scroll -->
    <div class="header-progress" aria-hidden="true">
      <span class="header-progress__bar" />
    </div>

    <div v-if="searchOpen" id="header-search-panel" class="border-t border-linoa-line bg-linoa-ivory py-5">
      <form class="linoa-container" role="search" @submit.prevent="submitSearch">
        <label for="header-search" class="mb-2 block text-sm">Buscar mueble por nombre o SKU</label>
        <div class="flex gap-2">
          <input id="header-search" ref="searchInput" v-model="searchText" type="search" enterkeyhint="search" placeholder="Escritorio, tocador u organizador…" class="linoa-input">
          <button type="submit" class="btn-primary shrink-0 px-4">Buscar</button>
        </div>
      </form>
    </div>
    <nav v-if="mobileOpen" id="mobile-nav" aria-label="Menú móvil" class="mobile-nav border-t border-linoa-line bg-linoa-paper px-5 py-4 md:hidden">
      <ul class="divide-y divide-linoa-line">
        <li v-for="item in navLinks" :key="item.to">
          <NuxtLink :to="item.to" :aria-current="isCurrent(item.to) ? 'page' : undefined" class="flex min-h-[56px] items-center justify-between py-3 text-lg" :class="{ 'font-medium': isCurrent(item.to) }">
            {{ item.label }}
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m9 5 7 7-7 7" /></svg>
          </NuxtLink>
        </li>
        <li><NuxtLink to="/cotizar" class="flex min-h-[56px] items-center py-3 text-lg">Mi cotización ({{ cart.totalQuantity }})</NuxtLink></li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.header-nav-link {
  position: relative;
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  transition: color 150ms ease;
}
.header-nav-link::after {
  content: '';
  position: absolute;
  bottom: 6px;
  inset-inline: 0;
  height: 1px;
  background: #C9A46A;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 240ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease;
}
.header-nav-link--current::after {
  background: currentColor;
  transform: scaleX(1);
}
.header-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  pointer-events: none;
  overflow: hidden;
}
.header-progress__bar {
  display: block;
  width: 100%;
  height: 100%;
  background: #C9A46A;
  transform: scaleX(0);
  transform-origin: left;
}
.mobile-nav { max-height: calc(100dvh - 80px); overflow-y: auto; overscroll-behavior: contain; }

@media (hover: hover) and (pointer: fine) {
  .header-nav-link:hover { color: #795B2D; }
  .header-nav-link:hover::after { transform: scaleX(1); }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    @keyframes header-read-progress {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }
    .header-progress__bar {
      animation: header-read-progress linear both;
      animation-timeline: scroll(root);
    }
  }
}
</style>

<script setup lang="ts">
import type { UserRole } from '#shared/domain/types'

const auth = useAuthStore()
const router = useRouter()
const { message, visible } = useToast()

useHead({
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})

const navItems: { label: string; to: string; roles: UserRole[] }[] = [
  { label: 'Resumen', to: '/admin', roles: ['admin', 'catalog', 'sales', 'auditor'] },
  { label: 'Productos', to: '/admin/productos', roles: ['admin', 'catalog', 'auditor'] },
  { label: 'Colecciones', to: '/admin/colecciones', roles: ['admin', 'catalog', 'auditor'] },
  { label: 'Acabados', to: '/admin/acabados', roles: ['admin', 'catalog', 'auditor'] },
  { label: 'Cotizaciones', to: '/admin/cotizaciones', roles: ['admin', 'sales', 'auditor'] },
  { label: 'Clientes', to: '/admin/clientes', roles: ['admin', 'sales'] },
  { label: 'Configuración', to: '/admin/configuracion', roles: ['admin'] },
  { label: 'Auditoría', to: '/admin/auditoria', roles: ['admin', 'auditor'] }
]

const visibleNav = computed(() =>
  navItems.filter((item) => auth.hasRole(item.roles))
)

async function handleLogout() {
  await auth.logout()
  router.push('/admin/login')
}
</script>

<template>
  <div class="admin-shell flex min-h-screen flex-col bg-linoa-paper text-linoa-ink">
    <a href="#admin-main" class="skip-link">Ir al contenido</a>
    <header class="border-b border-linoa-line bg-linoa-ivory">
      <div class="linoa-container flex flex-wrap items-center justify-between gap-4 py-4">
        <div class="flex flex-wrap items-center gap-3">
          <NuxtLink to="/admin" class="font-editorial text-2xl text-linoa-ink">
            LINOA · Administración
          </NuxtLink>
          <span
            v-if="auth.user"
            class="border border-linoa-line bg-linoa-paper px-2.5 py-0.5 text-xs uppercase tracking-wider text-linoa-muted"
          >
            Rol: {{ auth.user.role }}
          </span>
        </div>

        <div class="flex items-center gap-4 text-sm">
          <NuxtLink to="/" class="link-editorial">Ver sitio público</NuxtLink>
          <button
            v-if="auth.user"
            type="button"
            class="btn-ghost text-xs"
            @click="handleLogout"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      <nav
        v-if="auth.user"
        aria-label="Navegación administrativa"
        class="border-t border-linoa-line bg-linoa-paper"
      >
        <div class="linoa-container flex gap-1 overflow-x-auto py-2">
          <NuxtLink
            v-for="item in visibleNav"
            :key="item.to"
            :to="item.to"
            class="inline-flex min-h-11 items-center whitespace-nowrap px-3.5 py-2 text-sm text-linoa-muted transition-colors hover:text-linoa-ink"
            exact-active-class="bg-linoa-ink text-linoa-ivory hover:text-linoa-ivory"
          >
            {{ item.label }}
          </NuxtLink>
        </div>
      </nav>
    </header>

    <main id="admin-main" tabindex="-1" class="linoa-container min-w-0 flex-1 py-8 focus:outline-none">
      <slot />
    </main>

    <div
      role="status"
      aria-live="polite"
      class="pointer-events-none fixed bottom-5 right-5 z-50 max-w-[calc(100%-40px)] bg-linoa-ink px-5 py-3 text-sm text-linoa-ivory transition-opacity duration-200"
      :class="visible ? 'opacity-100' : 'opacity-0'"
    >
      {{ message }}
    </div>
  </div>
</template>

<script setup lang="ts">
import type { QuoteStatus } from '#shared/domain/types'
import { QUOTE_STATUS_LABELS } from '#shared/domain/quote'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

interface DashboardStats {
  totalProducts: number
  publishedProducts: number
  draftProducts: number
  totalQuotes: number
  newQuotes: number
  totalCustomers: number
  totalViews: number
  funnel: Record<QuoteStatus, number>
  topProducts: { id: string; name: string; sku: string; viewsCount: number; status: string }[]
}

const { data: stats, pending, error } = await useFetch<DashboardStats>('/api/admin/dashboard')

useHead({ title: 'Resumen | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-4xl text-linoa-ink">Resumen operativo</h1>
      <p class="mt-2 text-sm text-linoa-muted">
        Métricas reales del catálogo y embudo de cotizaciones.
      </p>
    </div>

    <div v-if="error" class="linoa-notice">
      No se pudieron cargar las métricas: {{ error.statusMessage }}
    </div>

    <div v-else-if="pending" class="text-sm text-linoa-muted">Cargando métricas...</div>

    <template v-else-if="stats">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="linoa-panel">
          <p class="text-xs uppercase tracking-wider text-linoa-muted">Solicitudes nuevas</p>
          <p class="mt-2 font-editorial text-4xl text-linoa-ink">{{ stats.newQuotes }}</p>
          <p class="mt-1 text-xs text-linoa-muted">{{ stats.totalQuotes }} registradas en total</p>
        </div>
        <div class="linoa-panel">
          <p class="text-xs uppercase tracking-wider text-linoa-muted">Productos publicados</p>
          <p class="mt-2 font-editorial text-4xl text-linoa-ink">{{ stats.publishedProducts }}</p>
          <p class="mt-1 text-xs text-linoa-muted">{{ stats.draftProducts }} en borrador</p>
        </div>
        <div class="linoa-panel">
          <p class="text-xs uppercase tracking-wider text-linoa-muted">Clientes registrados</p>
          <p class="mt-2 font-editorial text-4xl text-linoa-ink">{{ stats.totalCustomers }}</p>
        </div>
        <div class="linoa-panel">
          <p class="text-xs uppercase tracking-wider text-linoa-muted">Visitas a fichas</p>
          <p class="mt-2 font-editorial text-4xl text-linoa-ink">{{ stats.totalViews }}</p>
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <div class="linoa-panel">
          <h2 class="text-2xl text-linoa-ink">Embudo de cotizaciones</h2>
          <dl class="mt-4 space-y-2.5 text-sm">
            <div
              v-for="(label, statusKey) in QUOTE_STATUS_LABELS"
              :key="statusKey"
              class="flex items-center justify-between border-b border-linoa-line pb-2"
            >
              <dt class="text-linoa-muted">{{ label }}</dt>
              <dd class="font-medium text-linoa-ink">{{ stats.funnel[statusKey] || 0 }}</dd>
            </div>
          </dl>
        </div>

        <div class="linoa-panel">
          <h2 class="text-2xl text-linoa-ink">Productos más consultados</h2>
          <ul class="mt-4 divide-y divide-linoa-line text-sm">
            <li
              v-for="p in stats.topProducts"
              :key="p.id"
              class="flex items-center justify-between py-2.5"
            >
              <div>
                <p class="font-medium text-linoa-ink">{{ p.name }}</p>
                <p class="text-xs text-linoa-muted">{{ p.sku }} · {{ p.status }}</p>
              </div>
              <span class="text-xs text-linoa-muted">{{ p.viewsCount }} visitas</span>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { AuditLog } from '#shared/domain/types'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const { data, error } = await useFetch<{ items: AuditLog[] }>('/api/admin/audit')
const logs = computed(() => data.value?.items || [])

useHead({ title: 'Auditoría | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-4xl text-linoa-ink">Registro de auditoría</h1>
      <p class="mt-1 text-sm text-linoa-muted">
        Trazabilidad de acciones administrativas con datos sensibles redactados.
      </p>
    </div>

    <div v-if="error" class="linoa-notice">
      Acceso denegado: {{ error.statusMessage }}
    </div>

    <div v-else class="overflow-x-auto border border-linoa-line bg-linoa-paper">
      <table v-if="logs.length" class="w-full text-left text-xs">
        <thead class="border-b border-linoa-line bg-linoa-ivory uppercase text-linoa-muted">
          <tr>
            <th class="px-4 py-3">Fecha (UTC/Local)</th>
            <th class="px-4 py-3">Actor / Rol</th>
            <th class="px-4 py-3">Acción</th>
            <th class="px-4 py-3">Entidad</th>
            <th class="px-4 py-3">Resumen sanitizado</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-linoa-line">
          <tr v-for="log in logs" :key="log.id">
            <td class="whitespace-nowrap px-4 py-3 text-linoa-muted">
              {{ new Date(log.timestamp).toLocaleString('es-GT') }}
            </td>
            <td class="px-4 py-3">{{ log.actorId }} ({{ log.actorRole }})</td>
            <td class="px-4 py-3 font-medium text-linoa-ink">{{ log.action }}</td>
            <td class="px-4 py-3">{{ log.entity }} / {{ log.entityId }}</td>
            <td class="px-4 py-3 font-mono text-[11px] text-linoa-muted">
              {{ JSON.stringify(log.sanitizedDiff) }}
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState
        v-else
        title="Sin eventos registrados aún"
        description="Las acciones administrativas de creación o modificación quedarán registradas aquí."
      />
    </div>
  </div>
</template>

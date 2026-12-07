<script setup lang="ts">
import type { Customer } from '#shared/domain/types'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const { data, error } = await useFetch<{ items: Customer[] }>('/api/admin/customers')
const customers = computed(() => data.value?.items || [])

useHead({ title: 'Clientes | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-4xl text-linoa-ink">Clientes</h1>
      <p class="mt-1 text-sm text-linoa-muted">
        Acceso restringido a roles de administración y ventas.
      </p>
    </div>

    <div v-if="error" class="linoa-notice">
      Acceso denegado: {{ error.statusMessage }}
    </div>

    <div v-else class="overflow-x-auto border border-linoa-line bg-linoa-paper">
      <table v-if="customers.length" class="w-full text-left text-sm">
        <thead class="border-b border-linoa-line bg-linoa-ivory text-xs uppercase text-linoa-muted">
          <tr>
            <th class="px-4 py-3">Nombre</th>
            <th class="px-4 py-3">Contacto</th>
            <th class="px-4 py-3">Municipio</th>
            <th class="px-4 py-3">Solicitudes</th>
            <th class="px-4 py-3">Consentimiento</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-linoa-line">
          <tr v-for="c in customers" :key="c.id">
            <td class="px-4 py-3 font-medium text-linoa-ink">{{ c.name }}</td>
            <td class="px-4 py-3 text-xs">
              <p v-if="c.phone">{{ c.phone }}</p>
              <p v-if="c.email">{{ c.email }}</p>
            </td>
            <td class="px-4 py-3">{{ c.municipality }}</td>
            <td class="px-4 py-3">{{ c.quotesCount }}</td>
            <td class="px-4 py-3 text-xs text-linoa-muted">
              {{ new Date(c.consentAt).toLocaleDateString('es-GT') }}
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState
        v-else
        title="Sin clientes registrados"
        description="Los contactos se registran automáticamente al recibir cotizaciones con consentimiento."
      />
    </div>
  </div>
</template>

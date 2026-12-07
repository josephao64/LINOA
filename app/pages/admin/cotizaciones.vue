<script setup lang="ts">
import type { Quote, QuoteStatus } from '#shared/domain/types'
import { formatDimensions, formatPriceMinor } from '#shared/domain/pricing'
import { ALLOWED_QUOTE_TRANSITIONS, getRequestTypeLabel, QUOTE_STATUS_LABELS } from '#shared/domain/quote'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

const auth = useAuthStore()
const toast = useToast()
const canEdit = computed(() => auth.hasRole(['admin', 'sales']))

const statusFilter = ref<string>('')
const { data, refresh } = await useFetch<{ items: Quote[] }>('/api/admin/quotes', {
  query: computed(() => ({ status: statusFilter.value || undefined })),
  watch: [statusFilter]
})

const quotes = computed(() => data.value?.items || [])
const selected = ref<Quote | null>(null)

const editState = reactive({
  status: 'nueva' as QuoteStatus,
  finalQuetzales: '',
  assignedTo: '',
  notes: '',
  historyNote: ''
})
const errorMsg = ref('')

function openQuote(q: Quote) {
  selected.value = q
  errorMsg.value = ''
  Object.assign(editState, {
    status: q.status,
    finalQuetzales: q.finalAmountMinor != null ? String(q.finalAmountMinor / 100) : '',
    assignedTo: q.assignedTo || '',
    notes: q.notes || '',
    historyNote: ''
  })
}

const allowedNextStatuses = computed(() => {
  if (!selected.value) return []
  return [selected.value.status, ...ALLOWED_QUOTE_TRANSITIONS[selected.value.status]]
})

async function updateQuote() {
  if (!selected.value) return
  errorMsg.value = ''
  try {
    const finalAmountMinor =
      editState.finalQuetzales.trim() === ''
        ? null
        : Math.round(Number(editState.finalQuetzales) * 100)

    const res = await $fetch<{ quote: Quote }>(`/api/admin/quotes/${selected.value.id}`, {
      method: 'PATCH',
      body: {
        status: editState.status,
        finalAmountMinor,
        assignedTo: editState.assignedTo.trim() || null,
        notes: editState.notes.trim(),
        historyNote: editState.historyNote.trim() || undefined
      }
    })
    selected.value = res.quote
    editState.historyNote = ''
    toast.show(`Cotización ${res.quote.publicCode} actualizada.`)
    await refresh()
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'No se pudo actualizar la cotización.'
  }
}

useHead({ title: 'Cotizaciones | Administración LINOA Studio' })
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-4xl text-linoa-ink">Cotizaciones</h1>
        <p class="mt-1 text-sm text-linoa-muted">
          Bandeja de solicitudes con snapshots históricos e historial de cambios.
        </p>
      </div>
      <label class="text-xs text-linoa-muted">
        Filtrar estado
        <select v-model="statusFilter" class="linoa-input mt-1 w-44">
          <option value="">Todos</option>
          <option v-for="(label, key) in QUOTE_STATUS_LABELS" :key="key" :value="key">
            {{ label }}
          </option>
        </select>
      </label>
    </div>

    <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div class="overflow-x-auto border border-linoa-line bg-linoa-paper lg:col-span-7">
        <table v-if="quotes.length" class="w-full text-left text-sm">
          <thead class="border-b border-linoa-line bg-linoa-ivory text-xs uppercase text-linoa-muted">
            <tr>
              <th class="px-4 py-3">Código</th>
              <th class="px-4 py-3">Cliente</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3">Monto final</th>
              <th class="px-4 py-3" />
            </tr>
          </thead>
          <tbody class="divide-y divide-linoa-line">
            <tr v-for="q in quotes" :key="q.id">
              <td class="px-4 py-3 font-medium text-linoa-ink">{{ q.publicCode }}</td>
              <td class="px-4 py-3">
                <p>{{ q.contactSnapshot.name }}</p>
                <p class="text-xs text-linoa-muted">{{ q.contactSnapshot.municipality }}</p>
              </td>
              <td class="px-4 py-3">
                <span class="border border-linoa-line px-2 py-0.5 text-xs">
                  {{ QUOTE_STATUS_LABELS[q.status] }}
                </span>
              </td>
              <td class="px-4 py-3">{{ formatPriceMinor(q.finalAmountMinor) }}</td>
              <td class="px-4 py-3 text-right">
                <button type="button" class="link-editorial text-xs" @click="openQuote(q)">
                  Ver detalle
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <EmptyState
          v-else
          title="Sin solicitudes todavía"
          description="Cuando un cliente envíe una cotización desde el sitio público aparecerá aquí."
        />
      </div>

      <div v-if="selected" class="linoa-panel space-y-5 lg:col-span-5">
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-xs uppercase tracking-wider text-linoa-muted">Solicitud</p>
            <h2 class="text-2xl text-linoa-ink">{{ selected.publicCode }}</h2>
          </div>
          <span class="border border-linoa-ink px-2.5 py-1 text-xs">
            {{ QUOTE_STATUS_LABELS[selected.status] }}
          </span>
        </div>

        <div class="border-y border-linoa-line py-3 text-xs space-y-1">
          <p><strong>Cliente:</strong> {{ selected.contactSnapshot.name }}</p>
          <p v-if="selected.contactSnapshot.phone"><strong>Teléfono:</strong> {{ selected.contactSnapshot.phone }}</p>
          <p v-if="selected.contactSnapshot.email"><strong>Correo:</strong> {{ selected.contactSnapshot.email }}</p>
          <p><strong>Entrega:</strong> {{ selected.contactSnapshot.municipality }}</p>
        </div>

        <div class="space-y-2">
          <h3 class="text-sm font-medium text-linoa-ink">Artículos (snapshot)</h3>
          <div
            v-for="(it, idx) in selected.items"
            :key="idx"
            class="border border-linoa-line bg-linoa-paper p-3 text-xs"
          >
            <p class="mb-1 text-[11px] font-medium text-linoa-muted">
              {{ getRequestTypeLabel(it.requestType) }}
              <span v-if="it.furnitureType"> · {{ it.furnitureType }}</span>
            </p>
            <p class="font-medium text-linoa-ink">{{ it.nameSnapshot }} ({{ it.skuSnapshot }}) × {{ it.quantity }}</p>
            <p class="text-linoa-muted">Acabado: {{ it.finish }} · Medidas: {{ formatDimensions(it.dimensionsCm) }}</p>
            <p v-if="it.shelfSide" class="text-linoa-muted">Entrepaños: {{ it.shelfSide }}</p>
            <p v-if="it.notes" class="italic text-linoa-muted">Nota: {{ it.notes }}</p>
          </div>
        </div>

        <form v-if="canEdit" class="space-y-3 border-t border-linoa-line pt-4" @submit.prevent="updateQuote">
          <label class="block text-xs text-linoa-muted">
            Estado
            <select v-model="editState.status" name="quoteStatus" class="linoa-input mt-1">
              <option v-for="st in allowedNextStatuses" :key="st" :value="st">
                {{ QUOTE_STATUS_LABELS[st] }}
              </option>
            </select>
          </label>

          <label class="block text-xs text-linoa-muted">
            Monto final cotizado (GTQ)
            <input
              v-model="editState.finalQuetzales"
              type="number"
              min="0"
              step="0.01"
              placeholder="Ej. 1450.00"
              class="linoa-input mt-1"
            >
          </label>

          <label class="block text-xs text-linoa-muted">
            Responsable asignado
            <input v-model="editState.assignedTo" type="text" class="linoa-input mt-1">
          </label>

          <label class="block text-xs text-linoa-muted">
            Notas internas
            <textarea v-model="editState.notes" rows="2" class="linoa-input mt-1" />
          </label>

          <label class="block text-xs text-linoa-muted">
            Nota de cambio de estado (auditoría)
            <input v-model="editState.historyNote" type="text" class="linoa-input mt-1">
          </label>

          <p v-if="errorMsg" role="alert" class="text-xs text-red-800">{{ errorMsg }}</p>
          <button type="submit" data-testid="save-quote-status" class="btn-primary w-full">
            Guardar seguimiento
          </button>
        </form>

        <div class="border-t border-linoa-line pt-4">
          <h3 class="text-xs font-medium uppercase tracking-wider text-linoa-muted">Historial</h3>
          <ul class="mt-2 space-y-2 text-xs">
            <li v-for="(h, i) in selected.history" :key="i" class="border-l-2 border-linoa-gold pl-2.5">
              <p class="font-medium text-linoa-ink">
                {{ QUOTE_STATUS_LABELS[h.status] }} · {{ h.actorName }}
              </p>
              <p class="text-linoa-muted">{{ new Date(h.timestamp).toLocaleString('es-GT') }}</p>
              <p v-if="h.note" class="text-linoa-muted">{{ h.note }}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

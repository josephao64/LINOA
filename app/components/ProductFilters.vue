<script setup lang="ts">
import type { Finish } from '#shared/domain/types'

export interface CatalogFilterModel {
  q: string
  finish: string
  price: string
  availability: string
  maxWidth: string
}

const props = defineProps<{
  modelValue: CatalogFilterModel
  finishes: Finish[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: CatalogFilterModel]
  reset: []
}>()

function updateField<K extends keyof CatalogFilterModel>(key: K, value: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value
  })
}

const hasActiveFilters = computed(() =>
  Boolean(
    props.modelValue.q ||
      props.modelValue.finish ||
      props.modelValue.price ||
      props.modelValue.availability ||
      props.modelValue.maxWidth
  )
)
</script>

<template>
  <div class="catalog-filters">
    <div class="catalog-filter-grid">
      <label class="block text-sm text-linoa-muted">
        Buscar por nombre o SKU
        <input
          type="search"
          :value="modelValue.q"
          placeholder="Ej. Escritorio, DEMO-WRK"
          class="linoa-input mt-1.5"
          @input="updateField('q', ($event.target as HTMLInputElement).value)"
        >
      </label>

      <label class="block text-sm text-linoa-muted">
        Acabado
        <select
          :value="modelValue.finish"
          class="linoa-input mt-1.5"
          @change="updateField('finish', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Todos los acabados</option>
          <option v-for="f in finishes" :key="f.id" :value="f.id">
            {{ f.name }}
          </option>
        </select>
      </label>

      <label class="block text-sm text-linoa-muted">
        Precio y orden
        <select
          :value="modelValue.price"
          class="linoa-input mt-1.5"
          @change="updateField('price', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Relevancia</option>
          <option value="known">Con precio publicado</option>
          <option value="ask">Consultar precio</option>
          <option value="asc">Menor a mayor</option>
          <option value="desc">Mayor a menor</option>
        </select>
      </label>

      <label class="block text-sm text-linoa-muted">
        Disponibilidad
        <select
          :value="modelValue.availability"
          class="linoa-input mt-1.5"
          @change="updateField('availability', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Todas</option>
          <option value="disponible">Disponible</option>
          <option value="bajo_pedido">Bajo pedido</option>
          <option value="consultar">Consultar</option>
        </select>
      </label>

      <label class="block text-sm text-linoa-muted">
        Ancho máximo (cm)
        <input
          type="number"
          min="1"
          max="500"
          :value="modelValue.maxWidth"
          placeholder="Sin límite"
          class="linoa-input mt-1.5"
          @input="updateField('maxWidth', ($event.target as HTMLInputElement).value)"
        >
      </label>
    </div>

    <div v-if="hasActiveFilters" class="mt-3 flex justify-end">
      <button type="button" class="link-editorial text-xs" @click="$emit('reset')">
        Limpiar filtros
      </button>
    </div>
  </div>
</template>

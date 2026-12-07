<script setup lang="ts">
const props = defineProps<{
  collectionId: string
  finishColor: string
  width: number | null
  height: number | null
  depth: number | null
  shelfSide: 'Derecha' | 'Izquierda' | ''
}>()

const mirrorTransform = computed(() =>
  props.shelfSide === 'Izquierda' ? 'translate(340 0) scale(-1 1)' : ''
)
const isDeskLike = computed(() => props.collectionId !== 'living')
const isBeauty = computed(() => props.collectionId === 'beauty')
</script>

<template>
  <div class="border border-linoa-line bg-linoa-ivory p-4 text-center">
    <svg
      viewBox="0 0 340 230"
      role="img"
      aria-label="Esquema orientativo 2D del mueble, no a escala"
      class="mx-auto max-h-[220px] w-full"
    >
      <ellipse cx="170" cy="198" rx="122" ry="11" fill="#392415" opacity="0.12" />
      <g
        :transform="mirrorTransform"
        :fill="finishColor || '#F5F3EE'"
        stroke="#867461"
        stroke-width="0.9"
        stroke-linejoin="round"
      >
        <path d="M48 72 98 42 295 42 245 72Z M48 72H245V80H48Z M245 72 295 42V50L245 80Z" />
        <path d="M51 80H59V196H51Z M59 80 100 54V169L59 196Z M237 80H245V196H237Z M245 80 295 50V166L245 196Z" />
        <path
          v-if="isDeskLike"
          d="M175 80H183V196H175Z M183 80 233 50V166L183 196Z M183 136 233 106H287L237 136Z M183 136H237V143H183Z M183 188 233 158H287L237 188Z M183 188H237V195H183Z M100 114H175V129H100Z"
        />
        <path
          v-else
          d="M59 136H237V144H59Z M116 80H124V196H116Z M175 80H183V196H175Z M59 188H237V196H59Z"
        />
        <template v-if="isBeauty">
          <path d="M62 72V12H245V72H237V20H70V72Z" />
          <path d="M70 20H237V71H70Z" fill="#D1C6B8" />
          <path d="M74 24H233V67" fill="none" stroke="#D8B77A" stroke-width="3" />
        </template>
      </g>
      <g fill="none" stroke="#79634F">
        <path d="M48 207V218 M245 207V218 M48 213H245 M27 72H38 M27 196H38 M32 72V196" />
      </g>
      <g fill="#392415" font-size="11" text-anchor="middle">
        <text x="147" y="227">{{ width ?? '—' }} cm</text>
        <text x="21" y="134" transform="rotate(-90 21 134)">{{ height ?? '—' }} cm</text>
        <text x="283" y="205">{{ depth ?? '—' }} cm</text>
      </g>
    </svg>
    <p class="mt-2 text-xs text-linoa-muted">
      Esquema orientativo 2D, no está a escala ni sustituye plano de fabricación.
    </p>
  </div>
</template>

<script setup lang="ts">
import type { ProductImage } from '#shared/domain/types'
const props = defineProps<{ images: ProductImage[]; productName: string }>()
const activeIndex = ref(0)
const imageFailed = ref(false)
const dialog = ref<HTMLDialogElement | null>(null)
const zoomTrigger = ref<HTMLButtonElement | null>(null)
const currentImage = computed(() => props.images[activeIndex.value] || props.images[0])
let previousOverflow = ''
let scrollLocked = false
watch(() => props.images, () => { activeIndex.value = 0 })
watch(() => currentImage.value?.url, () => { imageFailed.value = false })
function openZoom(event: MouseEvent) {
  if (!currentImage.value || imageFailed.value || !dialog.value) return
  previousOverflow = document.body.style.overflow
  dialog.value.dataset.motion = event.detail > 0 ? 'pointer' : 'keyboard'
  dialog.value.showModal()
  document.body.style.overflow = 'hidden'
  scrollLocked = true
}
function finishZoom() {
  if (scrollLocked) document.body.style.overflow = previousOverflow
  scrollLocked = false
  zoomTrigger.value?.focus()
}
function closeOnBackdrop(event: MouseEvent) {
  if (event.target !== dialog.value || !dialog.value) return
  const rect = dialog.value.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.value.close()
}
onBeforeUnmount(() => {
  if (scrollLocked) document.body.style.overflow = previousOverflow
})
</script>

<template>
  <div>
    <button ref="zoomTrigger" type="button" class="relative block aspect-[1.15/1] w-full overflow-hidden bg-linoa-sand text-left enabled:cursor-zoom-in" aria-label="Ampliar fotografía del producto" :disabled="!currentImage || imageFailed" @click="openZoom">
      <img v-if="currentImage && !imageFailed" :src="currentImage.url" :alt="currentImage.alt || productName" width="960" height="820" fetchpriority="high" class="h-full w-full object-cover" @error="imageFailed = true">
      <span v-else class="flex h-full items-center justify-center p-6 text-sm text-linoa-muted">Fotografía por confirmar</span>
      <span v-if="currentImage && !imageFailed" class="image-caption">Ampliar{{ currentImage.conceptual ? ' · Referencia conceptual' : '' }}</span>
    </button>
    <div v-if="images.length > 1" class="mt-3 flex flex-wrap gap-3" role="group" aria-label="Fotografías del producto">
      <button v-for="(im, idx) in images" :key="im.id || idx" type="button" class="h-16 w-20 overflow-hidden border-2 bg-linoa-sand p-0" :class="idx === activeIndex ? 'border-linoa-ink' : 'border-transparent'" :aria-label="`Ver imagen ${idx + 1} de ${images.length}`" :aria-pressed="idx === activeIndex" @click="activeIndex = idx">
        <img :src="im.url" alt="" width="80" height="64" loading="lazy" class="h-full w-full object-cover">
      </button>
    </div>
    <Teleport to="body">
      <dialog ref="dialog" class="gallery-dialog" :aria-label="`Vista ampliada de ${productName}`" @close="finishZoom" @click="closeOnBackdrop">
        <div class="gallery-dialog__header">
          <p class="text-sm">{{ productName }}</p>
          <button type="button" autofocus class="icon-button" aria-label="Cerrar vista ampliada" @click="dialog?.close()">
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <img v-if="currentImage" :src="currentImage.url" :alt="currentImage.alt || productName" width="1229" height="787">
        <p v-if="currentImage?.conceptual" class="mt-3 text-sm text-linoa-muted">Referencia conceptual</p>
      </dialog>
    </Teleport>
  </div>
</template>

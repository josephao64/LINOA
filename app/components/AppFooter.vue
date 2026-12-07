<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer bg-linoa-ink text-linoa-ivory">
    <div class="linoa-container py-14 md:py-16">
      <div class="grid gap-10 md:grid-cols-12">
        <div class="md:col-span-5">
          <img
            src="/images/logo.png"
            alt="LINOA Studio"
            width="145"
            height="67"
            class="mb-4 h-14 w-auto object-contain brightness-0 invert-[0.92]"
          >
          <p class="max-w-sm text-sm text-linoa-sand">
            La elegancia de lo simple. Muebles de melamina con diseño minimalista, cálido y funcional.
          </p>
          <p class="mt-3 text-sm text-linoa-sand">Jalapa, Guatemala · WhatsApp +502 5230-4656</p>
        </div>

        <div class="md:col-span-3">
          <h3 class="mb-3 text-base font-medium text-linoa-ivory">
            Colecciones
          </h3>
          <ul class="space-y-2 text-sm text-linoa-sand">
            <li><NuxtLink to="/colecciones" class="hover:text-linoa-ivory">Catálogo completo</NuxtLink></li>
            <li><NuxtLink to="/colecciones/work" class="hover:text-linoa-ivory">LINOA Work · Escritorios</NuxtLink></li>
            <li><NuxtLink to="/colecciones/beauty" class="hover:text-linoa-ivory">LINOA Beauty · Tocadores</NuxtLink></li>
            <li><NuxtLink to="/colecciones/living" class="hover:text-linoa-ivory">LINOA Living · Organización</NuxtLink></li>
          </ul>
        </div>

        <div class="md:col-span-4">
          <h3 class="mb-3 text-base font-medium text-linoa-ivory">
            Atención y políticas
          </h3>
          <ul class="space-y-2 text-sm text-linoa-sand">
            <li><NuxtLink to="/cotizar-idea" class="hover:text-linoa-ivory">Cotizar tu propia idea</NuxtLink></li>
            <li><NuxtLink to="/cotizar" class="hover:text-linoa-ivory">Mi cotización</NuxtLink></li>
            <li><NuxtLink to="/nosotros" class="hover:text-linoa-ivory">Nuestra filosofía</NuxtLink></li>
            <li><NuxtLink to="/contacto" class="hover:text-linoa-ivory">Contacto</NuxtLink></li>
            <li><NuxtLink to="/privacidad" class="hover:text-linoa-ivory">Aviso de privacidad</NuxtLink></li>
            <li><NuxtLink to="/terminos" class="hover:text-linoa-ivory">Términos y condiciones</NuxtLink></li>
          </ul>
        </div>
      </div>

      <div class="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#755B47] pt-5 text-xs text-linoa-sand">
        <span>© {{ year }} LINOA Studio · Jalapa, Guatemala</span>
        <NuxtLink to="/admin/login" class="hover:text-linoa-ivory">
          Acceso administrativo
        </NuxtLink>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin'
})

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const submitting = ref(false)

onMounted(async () => {
  if (!auth.checked) await auth.fetchMe()
  if (auth.isAuthenticated) {
    router.replace('/admin')
  }
})

async function handleLogin() {
  errorMessage.value = ''
  submitting.value = true
  try {
    await auth.login(email.value, password.value)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
    router.replace(redirect.startsWith('/admin') ? redirect : '/admin')
  } catch (err: any) {
    errorMessage.value =
      err?.data?.statusMessage || 'Credenciales incorrectas o usuario sin rol autorizado.'
  } finally {
    submitting.value = false
  }
}

useHead({
  title: 'Acceso administrativo | LINOA Studio',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})
</script>

<template>
  <div class="mx-auto max-w-md py-12">
    <div class="linoa-panel">
      <p class="text-xs uppercase tracking-[0.12em] text-linoa-muted">Acceso protegido</p>
      <h1 class="mt-2 text-3xl text-linoa-ink">Iniciar sesión</h1>
      <p class="mt-2 text-xs text-linoa-muted">
        Todas las operaciones administrativas se validan en el servidor según tu rol asignado.
      </p>

      <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
        <label class="block text-sm text-linoa-ink">
          Correo electrónico
          <input
            v-model="email"
            name="email"
            type="email"
            required
            autocomplete="username"
            class="linoa-input mt-1"
          >
        </label>

        <label class="block text-sm text-linoa-ink">
          Contraseña
          <input
            v-model="password"
            name="password"
            type="password"
            required
            autocomplete="current-password"
            class="linoa-input mt-1"
          >
        </label>

        <p v-if="errorMessage" role="alert" data-testid="login-error" class="text-sm text-red-800">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          data-testid="login-submit"
          :disabled="submitting"
          class="btn-primary w-full"
        >
          {{ submitting ? 'Verificando...' : 'Ingresar' }}
        </button>
      </form>

      <div v-if="config.public.devAuthEnabled" class="linoa-notice mt-6 text-xs">
        Entorno local sin Firebase configurado: la autenticación de pruebas está habilitada únicamente en desarrollo. En producción se requiere Firebase Authentication con custom claims.
      </div>
    </div>
  </div>
</template>

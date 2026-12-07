export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/admin/login') return
  const auth = useAuthStore()
  if (!auth.checked) {
    await auth.fetchMe()
  }
  if (!auth.isAuthenticated) {
    return navigateTo({
      path: '/admin/login',
      query: { redirect: to.fullPath }
    })
  }
})

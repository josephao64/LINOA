export default defineEventHandler((event) => {
  setResponseHeader(event, 'X-Content-Type-Options', 'nosniff')
  setResponseHeader(event, 'X-Frame-Options', 'SAMEORIGIN')
  setResponseHeader(event, 'Referrer-Policy', 'strict-origin-when-cross-origin')

  const path = event.path || ''
  if (path.startsWith('/admin') || path === '/cotizar') {
    setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  }
})

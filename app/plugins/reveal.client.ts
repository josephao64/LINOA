/**
 * Revelado editorial al hacer scroll + barra de progreso para navegadores sin scroll-timeline.
 *
 * - Solo oculta/revela si el script inline de <head> añadió `html.motion-ok`
 *   (JavaScript activo y sin `prefers-reduced-motion: reduce`).
 * - Usa `data-revealed` en lugar de clases para no interferir con Vue.
 * - Combina IntersectionObserver (threshold: 0) con un barrido pasivo de respaldo
 *   para que saltos rápidos (anclas o scroll programático) siempre revelen todo lo visible.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    const root = document.documentElement
    ;(window as Window & { __linoaReveal?: boolean }).__linoaReveal = true

    if (!root.classList.contains('motion-ok')) {
      return
    }

    const selector = '[data-reveal]:not([data-revealed])'

    const revealInView = (scope: ParentNode = document) => {
      const limit = window.innerHeight * 0.96
      scope.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.top <= limit && rect.bottom >= 0) {
          el.dataset.revealed = ''
        }
      })
    }

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        el.dataset.revealed = ''
      })
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          el.dataset.revealed = ''
          observer.unobserve(el)
        }
      },
      { threshold: 0, rootMargin: '0px 0px -4% 0px' }
    )

    const watch = (scope: ParentNode = document) => {
      revealInView(scope)
      scope.querySelectorAll<HTMLElement>(selector).forEach((el) => observer.observe(el))
    }

    watch(document)

    // Barrido pasivo en scroll para garantizar revelado inmediato incluso tras saltos con anclas
    let scrollTicking = false
    const supportsScrollTimeline =
      typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()')

    const onScroll = () => {
      if (scrollTicking) return
      scrollTicking = true
      requestAnimationFrame(() => {
        scrollTicking = false
        revealInView(document)
        if (!supportsScrollTimeline) {
          const bar = document.querySelector<HTMLElement>('.header-progress__bar')
          if (bar) {
            const max = document.documentElement.scrollHeight - window.innerHeight
            const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
            bar.style.transform = `scaleX(${ratio})`
          }
        }
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })

    nuxtApp.hook('page:finish', () => {
      requestAnimationFrame(() => watch(document))
    })

    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return
          if (node.matches(selector)) {
            const rect = node.getBoundingClientRect()
            if (rect.top <= window.innerHeight * 0.96 && rect.bottom >= 0) {
              node.dataset.revealed = ''
            } else {
              observer.observe(node)
            }
          }
          watch(node)
        })
      }
    }).observe(document.body, { childList: true, subtree: true })
  })
})

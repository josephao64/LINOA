import { expect, test } from '@playwright/test'

test.describe('Acabado editorial y accesibilidad', () => {
  test('el menú y la búsqueda se cierran con Escape y devuelven el foco', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/', { waitUntil: 'networkidle' })
    const menu = page.getByRole('button', { name: 'Abrir menú principal' })
    await menu.click()
    await expect(page.locator('#mobile-nav')).toBeVisible()
    await page.locator('#mobile-nav a').first().focus()
    await page.keyboard.press('Escape')
    await expect(page.locator('#mobile-nav')).toHaveCount(0)
    await expect(menu).toBeFocused()

    const search = page.getByRole('button', { name: 'Buscar en catálogo' })
    await search.click()
    await expect(page.locator('#header-search')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(search).toBeFocused()
    await search.click()
    await page.locator('#header-search').fill('Escritorio')
    await page.locator('#header-search').press('Enter')
    await expect(page).toHaveURL(/colecciones\?q=Escritorio/)
    await expect(page.getByTestId('catalog-count')).toContainText('1 producto encontrado')
  })

  test('la galería protege el foco y lo devuelve al cerrar', async ({ page }) => {
    await page.goto('/producto/escritorio-minimal-demo', { waitUntil: 'networkidle' })
    const trigger = page.getByRole('button', { name: 'Ampliar fotografía del producto' })
    await trigger.click()
    const dialog = page.getByRole('dialog')
    const close = page.getByRole('button', { name: 'Cerrar vista ampliada' })
    await expect(dialog).toBeVisible()
    await expect(close).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => Boolean(document.querySelector('dialog')?.contains(document.activeElement)))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
  })

  test('el contacto conserva un mensaje seleccionable cuando falla el portapapeles', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator.clipboard, 'writeText', { value: () => Promise.reject(new Error('Clipboard unavailable')) })
    })
    await page.goto('/contacto')
    await page.getByLabel('Nombre completo').fill('Prueba de diseño')
    await page.getByLabel('Mensaje', { exact: true }).fill('Quisiera consultar las medidas de un escritorio.')
    await page.getByRole('button', { name: 'Copiar mensaje', exact: true }).click()
    await expect(page.getByLabel('Tu mensaje, listo para copiar')).toHaveValue(/Quisiera consultar/)
    await expect(page.getByRole('status')).toContainText('Selecciona el texto manualmente')
  })

  test('los contenidos siguen visibles con movimiento reducido y sin JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce', javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Nuestras colecciones' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Diseños destacados' })).toBeVisible()
    const styles = await page.locator('.hero-editorial__copy').evaluate(el => ({
      opacity: getComputedStyle(el).opacity,
      animation: getComputedStyle(el).animationName
    }))
    expect(styles).toEqual({ opacity: '1', animation: 'none' })
    await context.close()
  })

  test('catálogo con nombres largos, sin fotografías y precios nulos', async ({ page, request }) => {
    const response = await request.get('/api/products')
    const original = await response.json()
    const item = { ...original.items[0], name: 'Escritorio de melamina con entrepaños laterales para estudio y organización del espacio de trabajo en casa', images: [], priceMinor: null }
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto('/contacto')
    await page.route('**/api/products?*', route => route.fulfill({ json: { items: [item], total: 1, page: 1, totalPages: 1 } }))
    await page.getByRole('button', { name: 'Abrir menú principal' }).click()
    await page.locator('#mobile-nav').getByRole('link', { name: 'Colecciones', exact: true }).click()
    await expect(page.locator('.product-card')).toContainText(item.name)
    await expect(page.locator('.product-card')).toContainText('Fotografía por confirmar')
    await expect(page.locator('.product-card')).toContainText('Consultar precio')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.route('**/api/products?*', route => route.fulfill({ json: { items: [], total: 0, page: 1, totalPages: 1 } }))
    await page.getByPlaceholder('Ej. Escritorio, DEMO-WRK').fill('Sin coincidencias')
    await expect(page.getByRole('heading', { name: 'No encontramos coincidencias' })).toBeVisible()
  })

  test('páginas públicas sin desbordamiento ni errores en los cinco tamaños', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
      for (const path of ['/', '/colecciones', '/producto/escritorio-minimal-demo', '/cotizar-idea', '/cotizar', '/nosotros', '/contacto']) {
        await page.goto(path)
        await expect(page.locator('h1')).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} a ${width}px`).toBe(true)
      }
    }
    expect(errors).toEqual([])
  })
})

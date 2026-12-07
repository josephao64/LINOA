import { expect, test } from '@playwright/test'

test.describe('LINOA Studio — Flujo público, cotización y seguridad', () => {
  test('catálogo público no expone borradores y precios nulos nunca muestran Q0', async ({ page, request }) => {
    // API pública no debe devolver el borrador interno
    const apiRes = await request.get('/api/products')
    expect(apiRes.ok()).toBeTruthy()
    const body = await apiRes.json()
    expect(body.items.some((p: any) => p.sku === 'DEMO-WRK-DRAFT')).toBe(false)

    // Ficha de borrador debe devolver 404
    const draftRes = await request.get('/api/products/escritorio-esquinero-borrador')
    expect(draftRes.status()).toBe(404)

    // Navegación visual en inicio y colecciones
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('LINOA')
    await expect(page.locator('main')).toContainText('Jalapa, Guatemala')
    await page.getByRole('link', { name: /Explorar colecciones/i }).click()
    await expect(page).toHaveURL(/\/colecciones/)
    await expect(page.getByTestId('catalog-count')).toContainText('productos encontrados')

    // Precios nulos dicen "Consultar precio", nunca Q0
    const content = await page.textContent('main')
    expect(content).toContain('Consultar precio')
    expect(content).not.toMatch(/Q\s*0(\.00)?\b/)
  })

  test('flujo completo: filtros, ficha, cambio de acabado, cesta persistente, validación e idempotencia', async ({ page, request }) => {
    await page.goto('/colecciones', { waitUntil: 'networkidle' })

    // Filtro por texto reflejado en URL
    const searchInput = page.getByPlaceholder('Ej. Escritorio, DEMO-WRK')
    await searchInput.click()
    await searchInput.fill('Escritorio')
    await expect(page).toHaveURL(/q=Escritorio/)
    await expect(page.getByTestId('catalog-count')).toContainText('1 producto encontrado')

    // Abrir modal de producto al pulsar "Ver producto" (sin abandonar /colecciones)
    await page.getByRole('link', { name: 'Ver producto' }).first().click()
    const modal = page.getByTestId('product-modal')
    await expect(modal).toBeVisible()
    await expect(page).toHaveURL(/\/colecciones/)
    await expect(modal.getByTestId('modal-full-page-link')).toHaveAttribute(
      'href',
      /\/producto\/escritorio-minimal-demo/
    )
    await expect(modal.getByRole('button', { name: 'Roble' })).toBeVisible()
    await page.screenshot({ path: 'test-results/product-modal-desktop.png', fullPage: false })

    // 1) Pedido directo de mueble ya hecho por WhatsApp (+502 5230-4656) dentro del modal
    await expect(modal.getByTestId('whatsapp-direct-order')).toContainText('+502 5230-4656')
    await page.evaluate(() => {
      window.open = (() => null) as typeof window.open
    })
    await modal.getByTestId('whatsapp-direct-order').click()
    await expect(modal.locator('textarea[readonly]')).toHaveValue(/PEDIDO/)

    // 2) Cambiar a "Medidas diferentes", seleccionar acabado y medidas personalizadas dentro del modal
    await modal.getByTestId('mode-custom').click()
    await modal.getByRole('button', { name: 'Roble' }).click()
    await modal.getByLabel('Ancho (cm)').fill('135')
    await modal.getByLabel('Alto (cm)').fill('75')
    await modal.getByLabel('Fondo (cm)').fill('60')
    await modal.getByTestId('add-to-quote').click()

    await expect(page).toHaveURL(/\/cotizar/)
    await expect(page.getByTestId('cart-count')).toHaveText('1')

    // Persistencia tras recargar
    await page.reload()
    await expect(page.getByTestId('cart-count')).toHaveText('1')
    await expect(page.locator('main')).toContainText('Roble')
    await expect(page.locator('main')).toContainText('135 × 75 × 60 cm')

    // Envío inválido (sin consentimiento)
    await page.locator('input[name="name"]').fill('María López')
    await page.locator('input[name="phone"]').fill('50255550001')
    await page.locator('input[name="municipality"]').fill('Jalapa')
    await page.getByTestId('submit-quote').click()
    await expect(page.getByTestId('quote-error')).toContainText('aviso de privacidad')

    // Envío válido con consentimiento y enlace WhatsApp a +502 5230-4656
    await page.evaluate(() => {
      window.open = (() => null) as typeof window.open
    })
    await page.locator('input[name="consent"]').check()
    await page.getByTestId('submit-quote').click()
    await expect(page.getByTestId('quote-confirmation')).toBeVisible()
    const code = await page.getByTestId('quote-code').textContent()
    expect(code).toMatch(/^LIN-\d{4}-\d{4}$/)
    const waHref = await page.getByTestId('quote-whatsapp-link').getAttribute('href')
    expect(waHref).toContain('https://wa.me/50252304656?text=')
    expect(decodeURIComponent(waHref || '')).toContain('MEDIDAS DIFERENTES')

    // 3) Flujo "Cotizar tu propia idea" en /cotizar-idea
    await page.goto('/cotizar-idea', { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      window.open = (() => null) as typeof window.open
    })
    await page.getByRole('button', { name: 'Mueble de TV' }).click()
    await page.locator('input[name="ideaWidth"]').fill('160')
    await page.locator('input[name="ideaHeight"]').fill('55')
    await page.locator('input[name="ideaDepth"]').fill('40')
    await page.locator('textarea[name="ideaDescription"]').fill('Mueble de TV minimalista con dos puertas abatibles y paso de cables.')
    await page.locator('input[name="name"]').fill('Luis Morales')
    await page.locator('input[name="phone"]').fill('50255559999')
    await page.locator('input[name="municipality"]').fill('Jalapa')
    await page.locator('input[name="consent"]').check()
    await page.getByTestId('submit-idea').click()
    await expect(page.getByTestId('idea-confirmation')).toBeVisible()
    const ideaCode = await page.getByTestId('idea-code').textContent()
    expect(ideaCode).toMatch(/^LIN-\d{4}-\d{4}$/)
    const ideaWaHref = await page.getByTestId('idea-whatsapp-link').getAttribute('href')
    expect(ideaWaHref).toContain('https://wa.me/50252304656?text=')
    expect(decodeURIComponent(ideaWaHref || '')).toContain('PROPIA IDEA')

    // Prueba de idempotencia directa en API: doble envío con misma clave no duplica
    const payload = {
      idempotencyKey: 'e2e-idem-key-0001',
      consentAccepted: true,
      contact: { name: 'Carlos Pérez', phone: '50255550002', municipality: 'Mataquescuintla' },
      items: [
        {
          productId: 'demo-escritorio-minimal',
          skuSnapshot: 'DEMO-WRK-001',
          nameSnapshot: 'Escritorio Minimal',
          finish: 'Blanco',
          dimensionsCm: { width: 120, height: 75, depth: 60 },
          quantity: 1,
          unitPriceMinor: null,
          isSpecialRequest: true
        }
      ]
    }
    const r1 = await request.post('/api/quotes', { data: payload })
    const r2 = await request.post('/api/quotes', { data: payload })
    const b1 = await r1.json()
    const b2 = await r2.json()
    expect(b1.publicCode).toBe(b2.publicCode)
    expect(b2.deduplicated).toBe(true)
  })

  test('seguridad API y flujo administrativo: rechazo sin rol, RBAC, CRUD producto, subida inválida y auditoría', async ({ page, request }) => {
    // Sin sesión -> 401
    expect((await request.get('/api/admin/quotes')).status()).toBe(401)
    expect((await request.get('/api/admin/customers')).status()).toBe(401)
    expect((await request.get('/api/admin/audit')).status()).toBe(401)

    // Login con rol catálogo no puede ver clientes ni cambiar configuración
    const catLogin = await request.post('/api/auth/session', {
      data: { email: 'catalogo@linoa.local', password: 'linoa-dev-catalog' }
    })
    expect(catLogin.ok()).toBeTruthy()
    expect((await request.get('/api/admin/customers')).status()).toBe(403)
    expect((await request.patch('/api/admin/settings', { data: { heroTitle: 'Hacked' } })).status()).toBe(403)

    // Subida de archivo inválido (.txt) debe ser rechazada con 400
    const badUpload = await request.post('/api/admin/uploads', {
      multipart: {
        file: {
          name: 'malicious.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('not an image')
        }
      }
    })
    expect(badUpload.status()).toBe(400)

    // Login UI como administrador
    await page.goto('/admin/login')
    await page.locator('input[name="email"]').fill('admin@linoa.local')
    await page.locator('input[name="password"]').fill('linoa-dev-admin')
    await page.getByTestId('login-submit').click()
    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('heading', { name: 'Resumen operativo' })).toBeVisible()

    // Crear producto nuevo en /admin/productos
    await page.getByRole('link', { name: 'Productos' }).click()
    await expect(page).toHaveURL(/\/admin\/productos/)
    const uniqueSku = `E2E-${Date.now().toString().slice(-5)}`
    await page.locator('input[name="sku"]').fill(uniqueSku)
    await page.locator('input[name="name"]').fill('Escritorio E2E Verificado')
    await page.locator('textarea[name="description"]').fill('Producto creado durante la prueba automatizada E2E.')
    await page.locator('select[name="status"]').selectOption('published')
    await page.getByTestId('save-product').click()
    await expect(page.locator('table')).toContainText(uniqueSku)

    // Intentar duplicar el mismo SKU debe dar error
    await page.getByRole('button', { name: 'Nuevo producto' }).click()
    await page.locator('input[name="sku"]').fill(uniqueSku)
    await page.locator('input[name="name"]').fill('Escritorio Duplicado')
    await page.locator('textarea[name="description"]').fill('Intento de duplicado de SKU.')
    await page.getByTestId('save-product').click()
    await expect(page.getByTestId('product-form-error')).toContainText('ya está en uso')

    // Verificar registro en auditoría
    await page.getByRole('link', { name: 'Auditoría' }).click()
    await expect(page).toHaveURL(/\/admin\/auditoria/)
    await expect(page.locator('table')).toContainText('product.create')
  })

  test('revisión responsive sin desbordamiento horizontal en 360, 390, 768, 1024 y 1440 px', async ({ page }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 }
    ]

    for (const vp of viewports) {
      await page.setViewportSize(vp)
      await page.goto('/')
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(overflow, `Desbordamiento horizontal detectado en ${vp.width}px`).toBe(false)
      if (vp.width === 1440 || vp.width === 390) {
        await page.screenshot({ path: `test-results/home-${vp.width}px.png`, fullPage: false })
      }
      if (vp.width === 1440) {
        await page.evaluate(() => window.scrollTo(0, 920))
        await page.waitForTimeout(800)
        const heroTitleOpacity = await page.locator('#hero-title').evaluate((el) => getComputedStyle(el).opacity)
        expect(heroTitleOpacity, 'El titular del hero debe revelarse al hacer scroll').toBe('1')
        await page.screenshot({ path: 'test-results/home-1440px-scroll-hero.png', fullPage: false })
        await page.evaluate(() => window.scrollTo(0, 2100))
        await page.waitForTimeout(800)
        const manifestoOpacity = await page
          .getByRole('heading', { name: /La elegancia/i })
          .evaluate((el) => getComputedStyle(el).opacity)
        expect(manifestoOpacity, 'El titular de filosofía debe revelarse al hacer scroll').toBe('1')
        await page.screenshot({ path: 'test-results/home-1440px-scroll-mid.png', fullPage: false })
        await page.evaluate(() => window.scrollTo(0, 0))
      }
    }

    // Probar menú móvil en 390px
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir menú principal' }).click()
    await expect(page.locator('#mobile-nav')).toBeVisible()

    expect(consoleErrors).toEqual([])
  })
})

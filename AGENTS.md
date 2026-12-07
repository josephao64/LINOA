# AGENTS.md — Guía operativa para agentes de IA en LINOA Studio

## Propósito del repositorio
LINOA Studio es una plataforma comercial editorial para muebles de melamina (Jalapa, Guatemala), construida con **Nuxt 3 + Vue 3 + TypeScript + Tailwind CSS + Pinia + Firebase (Auth, Firestore, Storage)**.

## Principios irrenunciables
1. **Identidad editorial cálida y minimalista**: La fotografía y utilidad del mueble dominan la experiencia. No usar estética de dashboard genérico ni efectos llamativos (sin glassmorphism, sin gradientes neón, sin sombras exageradas).
2. **Integridad de precios y catálogo**:
   - Los precios se almacenan en centavos de GTQ (`priceMinor: number | null`).
   - Un precio `null` **NUNCA** se muestra como `Q0` ni `Q0.00`; siempre se muestra como `"Consultar precio"` o `"Sujeto a cotización"`.
   - No inventar testimonios, garantías, promociones, stock real ni datos comerciales no confirmados.
   - Los datos semilla de desarrollo deben estar explícitamente marcados como **demo / referencia conceptual**.
3. **Seguridad y privacidad**:
   - Nunca exponer clientes, cotizaciones, borradores ni logs de auditoría en endpoints públicos.
   - Nunca depender de controles visuales para autorización: cada endpoint `/api/admin/**` valida sesión/token y rol en el servidor.
   - Nunca registrar tokens, secretos ni teléfonos completos en logs técnicos.
   - No indexar `/admin/**` ni `/cotizar` (`noindex, nofollow`).
4. **Configurador y cotizaciones**:
   - El configurador 2D es orientativo y **no a escala**; nunca presentarlo como plano de fabricación.
   - El envío de cotización requiere consentimiento explícito del aviso de privacidad y usa `idempotencyKey` para evitar duplicados.
   - Abrir WhatsApp (`https://wa.me/...`) es un canal asistido: siempre ofrecer respaldo para copiar el mensaje si WhatsApp no está configurado o falla.

## Skills y guías de referencia
1. **Frontend Design (Anthropic)**: Dirección visual editorial, tipografía con carácter (`Bodoni Moda` + `Jost`), composición limpia y contraste legible.
   - Fuente: `https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md`
2. **Web Design Guidelines (Vercel)**: Auditoría de accesibilidad (WCAG 2.2 AA), foco visible, navegación por teclado, estados vacíos/carga/error y coherencia de formularios.
   - Fuente: `https://github.com/vercel-labs/web-interface-guidelines`
3. **Playwright (Microsoft)**: Pruebas E2E y validación visual en viewports 360, 390, 768, 1024 y 1440 px, sin desbordamiento horizontal ni errores de consola.

## Skills instaladas para el acabado visual
- **Emil Kowalski**: `.agents/skills/emil-design-eng/SKILL.md` para microinteracciones y acabado de componentes. Complementos: `review-animations`, `animation-performance`, `remove-animations`, `mobile-native` y `break-ui` en el mismo directorio de skills.
  - Fuente: `https://github.com/emilkowalski/skills`
- **Impeccable**: `.agents/skills/impeccable/SKILL.md`. La distribución actual reúne sus comandos de diseño, `critique`, `audit`, `polish`, `typeset`, `layout` y otros en una sola skill.
  - Fuente: `https://github.com/pbakaus/impeccable`
- **Taste**: `.agents/skills/design-taste-frontend/SKILL.md` para composición, jerarquía, espaciado y verificación visual.
  - Fuente: `https://github.com/Leonxlnx/taste-skill`
- Cargar la skill correspondiente al trabajo concreto; no ejecutar todos sus flujos para un ajuste pequeño. Las reglas de este proyecto prevalecen sobre sus valores predeterminados: conservar Nuxt/Vue, Bodoni Moda + Jost, identidad editorial cálida, movimiento discreto y datos comerciales confirmados. Respetar `prefers-reduced-motion`.
- Conservar las skills existentes `frontend-design` y `animate`. La instalación de herramientas no implica un rediseño ni autoriza sustituir fotografías reales por imágenes de referencia sin identificarlas como demo.
- Los scripts de Taste requieren Node 22 o superior. El Node del sistema es v20; se verificó Node v24.22.3 en `C:/Program Files/WindowsApps/OpenAI.Codex_26.1123.13983.0_x64__2p2nqsd0c76g0/app/resources/cua_node/bin/node.exe`. Usar ese ejecutable para los scripts de Taste mientras exista; verificar la ruta tras actualizar Codex. No cambiar el Node del proyecto por este requisito de la skill.

## Conexiones para inspección visual
- **Playwright MCP**: registrado en Codex como `playwright`, con Chrome en modo headless y una sesión aislada. Complementa `npm run test:e2e`; no lo reemplaza.
- **Figma**: plugin instalado en Codex (vía recomendada por la documentación de Figma para MCP). El acceso a archivos todavía debe verificarse con las herramientas de la integración y un archivo o nodo de referencia; la instalación por sí sola no demuestra ese acceso.

## Comandos clave
- `npm run dev` — Servidor de desarrollo Nuxt
- `npm run typecheck` — Verificación de tipos TypeScript (`nuxt typecheck`)
- `npm run test:unit` — Pruebas unitarias con Vitest
- `npm run test:e2e` — Pruebas E2E con Playwright
- `npm run build` — Compilación de producción

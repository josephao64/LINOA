# ARCHITECTURE.md — Arquitectura de la plataforma LINOA Studio

## Stack tecnológico
- **Framework**: Nuxt 3 + Vue 3 + TypeScript (SSR público, rutas reales e indexables).
- **Estilos**: Tailwind CSS con tokens de marca LINOA.
- **Estado cliente**: Pinia (cesta de cotización persistente en `localStorage`, estado de autenticación admin).
- **Validación compartida**: Zod (`shared/schemas/`) compartido entre cliente y servidor.
- **Backend / API**: Nitro server routes (`server/api/**`) con separación en `services/`, `repositories/` y `utils/`.
- **Persistencia y Auth**:
  - **Producción**: Firebase Authentication (custom claims), Cloud Firestore y Firebase Storage (reglas e índices versionados en `firestore.rules`, `firestore.indexes.json`, `storage.rules`).
  - **Desarrollo / Pruebas sin credenciales externas**: Repositorio local JSON (`LocalRepository`) alimentado con datos semilla explícitamente identificados como demo, y sesiones HTTP-only firmadas con HMAC para probar RBAC real en servidor sin exponer secretos.
- **Calidad**: Vitest (unitarias/dominio/validaciones), Playwright (E2E + revisión visual multi-viewport).

## Mapa de rutas
### Públicas
- `/` — Inicio editorial (Hero, Colecciones, Filosofía, Destacados, CTA)
- `/colecciones` — Catálogo general con filtros sincronizados en URL
- `/colecciones/[slug]` — Catálogo por colección (`work`, `beauty`, `living`)
- `/producto/[slug]` — Ficha de producto, galería con zoom y configurador 2D
- `/cotizar` — Cesta persistente, formulario con consentimiento e integración WhatsApp (`noindex`)
- `/nosotros` — Historia, valores y origen en Jalapa
- `/contacto` — Datos comerciales y formulario asistido
- `/privacidad` — Aviso de privacidad (estado borrador hasta aprobación del negocio)
- `/terminos` — Condiciones de cotización y entrega (estado borrador hasta aprobación)

### Privadas (`/admin/**` — `noindex, nofollow`)
- `/admin/login` — Inicio de sesión administrativo
- `/admin` — Dashboard con métricas reales (solicitudes nuevas, embudo, productos activos)
- `/admin/productos` — CRUD de productos, SKU/slug únicos, precios en centavos o null, publicación
- `/admin/colecciones` — CRUD de colecciones y orden
- `/admin/acabados` — Catálogo de acabados y colores HEX
- `/admin/cotizaciones` — Bandeja, filtros por estado, detalle, transición de estados y precio final
- `/admin/clientes` — Registro de clientes (restringido a `admin` y `sales`)
- `/admin/configuracion` — WhatsApp, redes, portada, condiciones de entrega
- `/admin/auditoria` — Trazabilidad de acciones sensibles con diffs sanitizados

## Contratos de API
| Endpoint | Acceso | Reglas clave |
| :--- | :--- | :--- |
| `GET /api/products` | Público | Solo `status === 'published'`. Filtros validados (`q`, `collection`, `finish`, `price`, `maxWidth`, `sort`, `featured`). |
| `GET /api/products/:slug` | Público | Solo publicados; 404 si no existe o es borrador. Incrementa contador de vistas. |
| `GET /api/collections` | Público | Solo colecciones activas ordenadas por `sortOrder`. |
| `GET /api/finishes` | Público | Solo acabados activos. |
| `GET /api/settings/public` | Público | Solo datos públicos (sin configuración privada ni logs). |
| `POST /api/quotes` | Público (rate-limited) | Valida schema Zod, consentimiento obligatorio, `idempotencyKey`, snapshots de artículos; devuelve `publicCode`. |
| `POST /api/auth/session` | Público | Crea sesión segura (Firebase ID Token o sesión dev/test cuando está habilitada). |
| `GET /api/auth/me` | Autenticado | Devuelve perfil y rol del usuario autenticado. |
| `POST /api/auth/logout` | Autenticado | Cierra sesión. |
| `GET /api/admin/dashboard` | `admin, catalog, sales, auditor` | Métricas reales de productos, vistas y embudo de cotizaciones. |
| `GET/POST/PATCH /api/admin/products` | `admin, catalog` | Reserva única de SKU y slug; validación de precios no negativos o `null`; auditoría. |
| `GET/POST/PATCH /api/admin/collections` | `admin, catalog` | Gestión de colecciones y auditoría. |
| `GET/POST/PATCH /api/admin/finishes` | `admin, catalog` | Gestión de acabados y auditoría. |
| `GET/PATCH /api/admin/quotes` | `admin, sales, auditor (solo lectura)` | Transiciones válidas de estado, precio final, notas, responsable y auditoría. |
| `GET /api/admin/customers` | `admin, sales` | Acceso restringido a datos de contacto de clientes. |
| `GET/PATCH /api/admin/settings` | `admin` | Configuración comercial y de portada con auditoría. |
| `GET /api/admin/audit` | `admin, auditor` | Consulta de logs sanitizados. |
| `POST /api/admin/uploads` | `admin, catalog` | Validación estricta de tipo MIME (`image/webp`, `image/jpeg`, `image/png`) y tamaño máximo (`5 MB`). |

## Roles y permisos (RBAC)
- `admin`: Acceso total, configuración y auditoría.
- `catalog`: Productos, colecciones, acabados y subida de imágenes; sin acceso a clientes ni configuración global.
- `sales`: Cotizaciones y clientes; sin modificar catálogo ni configuración.
- `auditor`: Lectura de dashboard, cotizaciones y auditoría; sin permisos de escritura.

## Backlog por fases
- **Fase 0**: Auditoría de prototipo, documentación (`AGENTS.md`, `DESIGN.md`, `ARCHITECTURE.md`, `docs/DECISIONS.md`), configuración Nuxt/Tailwind/Pinia/Firebase.
- **Fase 1**: Frontend público completo, catálogo con filtros en URL, ficha de producto, responsive y accesibilidad.
- **Fase 2**: Configurador 2D, cesta persistente con agrupación, formulario con consentimiento, idempotencia y flujo WhatsApp.
- **Fase 3**: Panel administrativo con autenticación, RBAC en servidor, CRUD completo, cotizaciones y auditoría.
- **Fase 4**: SEO (`robots.txt`, sitemap, meta tags), verificación de rendimiento/accesibilidad, pruebas unitarias y E2E, documentación de despliegue.
- **Fase 5 (fuera del MVP)**: Configurador 3D (Three.js), pagos en línea y seguimiento de entregas (pendiente de aprobación del negocio).

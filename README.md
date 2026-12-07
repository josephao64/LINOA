# LINOA Studio — Plataforma Comercial

Plataforma comercial editorial para **LINOA Studio** (Jalapa, Guatemala), desarrollada con **Nuxt 3 + Vue 3 + TypeScript + Tailwind CSS + Pinia + Firebase (Auth, Firestore, Storage)**.

## Características implementadas (MVP)
- **Sitio público editorial (SSR)**: Inicio, Colecciones (`/colecciones`, `/colecciones/:slug`), Ficha de producto (`/producto/:slug`), Nosotros, Contacto, Aviso de privacidad, Términos y página 404 personalizada.
- **Catálogo con filtros en URL**: Búsqueda por nombre/SKU/etiquetas, filtro por colección, acabado, precio/orden, disponibilidad y ancho máximo, con estados de carga, vacío y error.
- **Configurador 2D orientativo**: Vista esquemática SVG en vivo (acabado, orientación de entrepaños y cotas), validación de medidas positivas y aviso explícito de que no está a escala.
- **Flujo de cotización sin registro obligatorio**: Cesta persistente en navegador con agrupación de configuraciones idénticas, consentimiento obligatorio del aviso de privacidad, clave de idempotencia en servidor, código único (`LIN-YYYY-XXXX`), snapshot histórico e integración asistida con WhatsApp + respaldo de copia.
- **Panel administrativo protegido (`/admin/**`)**: Autenticación en servidor, control de roles (`admin`, `catalog`, `sales`, `auditor`), dashboard con métricas reales, CRUD de productos/colecciones/acabados, validación estricta de subida de imágenes, bandeja de cotizaciones con transiciones controladas, clientes restringidos, configuración comercial y auditoría sanitizada.
- **Seguridad y reglas Firebase**: `firestore.rules`, `firestore.indexes.json` y `storage.rules` listos para producción y Firebase Emulator Suite.

## Requisitos previos
- Node.js 20+
- npm 10+

## Instalación y desarrollo local
```bash
npm install
cp .env.example .env
npm run dev
```
El sitio estará disponible en `http://localhost:3000`.

### Cuentas de prueba locales (solo cuando `NUXT_DEV_AUTH_ENABLED=true` y sin Firebase configurado)
| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| Administrador | `admin@linoa.local` | `linoa-dev-admin` |
| Catálogo | `catalogo@linoa.local` | `linoa-dev-catalog` |
| Ventas | `ventas@linoa.local` | `linoa-dev-sales` |
| Auditoría | `auditor@linoa.local` | `linoa-dev-auditor` |

> **Importante**: En producción, configurar `NUXT_DEV_AUTH_ENABLED=false` y las variables `FIREBASE_*` para autenticar exclusivamente contra Firebase Authentication con `customClaims.role`.

## Pruebas y verificación
```bash
npm run typecheck
npm run test:unit
npm run test:e2e
npm run build
```

## Documentación del proyecto
- `AGENTS.md` — Principios operativos y skills de referencia
- `DESIGN.md` — Identidad visual, tokens de color y tipografía
- `ARCHITECTURE.md` — Rutas, contratos de API, RBAC y backlog
- `docs/DECISIONS.md` — Registro de decisiones de arquitectura (ADR)
- `docs/ADMIN_MANUAL.md` — Manual operativo del panel administrativo
- `docs/DEPLOY_AND_ROLLBACK.md` — Guía de despliegue, variables y rollback
- `linoa-studio/` — Prototipo HTML/CSS/JS original preservado como referencia histórica

# Registro de decisiones de arquitectura (ADR) — LINOA Studio

## ADR-001: Migración a Nuxt 3 + Vue 3 + TypeScript + Tailwind CSS + Pinia
- **Estado**: Aceptada
- **Contexto**: El prototipo previo era un sitio estático HTML/CSS/JS con rutas hash (`#colecciones`) y almacenamiento en `localStorage`, sin SEO de servidor ni seguridad real.
- **Decisión**: Adoptar Nuxt 3 con SSR para rutas públicas indexables, TypeScript estricto, Tailwind CSS con tokens de marca LINOA y Pinia para estado cliente (cesta de cotización).
- **Consecuencias**: Mejor SEO, separación clara entre servidor y cliente, y base preparada para comercio electrónico futuro.

## ADR-002: Patrón Repositorio con adaptador Firebase + adaptador local para desarrollo/pruebas
- **Estado**: Aceptada
- **Contexto**: Las credenciales de Firebase y presupuesto de hosting están pendientes de confirmación por el negocio, pero el desarrollo y las pruebas automatizadas no deben bloquearse.
- **Decisión**: Implementar una interfaz `LinoaRepository` en `server/repositories/` con soporte para Cloud Firestore (cuando `FIREBASE_PROJECT_ID` está configurado) y un repositorio local persistente en archivo JSON para desarrollo y CI/E2E.
- **Consecuencias**: Todo el flujo de negocio, validaciones, idempotencia, RBAC y auditoría se prueban de forma reproducible desde el día uno, manteniendo `firestore.rules`, `firestore.indexes.json` y `storage.rules` listos para producción.

## ADR-003: Precios en unidades menores (centavos de GTQ) o `null`
- **Estado**: Aceptada
- **Contexto**: Evitar errores de punto flotante y evitar mostrar `Q0` cuando un mueble aún no tiene precio oficial confirmado.
- **Decisión**: Almacenar todos los importes como enteros en centavos (`priceMinor: number | null`, `finalAmountMinor: number | null`). La función de formato devuelve `"Consultar precio"` ante `null`.
- **Consecuencias**: Precisión financiera y cero riesgo de publicar muebles gratuitos por error.

## ADR-004: Idempotencia y snapshot histórico en cotizaciones
- **Estado**: Aceptada
- **Contexto**: Un doble clic en el formulario o ediciones posteriores del catálogo podrían duplicar solicitudes o alterar lo que el cliente cotizó.
- **Decisión**: Exigir `idempotencyKey` en `POST /api/quotes` y guardar un snapshot inmutable de cada artículo (`skuSnapshot`, `nameSnapshot`, `finish`, `dimensionsCm`, `unitPriceMinor`) junto con `contactSnapshot` y `consentAt`.
- **Consecuencias**: Trazabilidad comercial confiable e integridad histórica.

## ADR-005: Preservación del prototipo original en `linoa-studio/`
- **Estado**: Aceptada
- **Contexto**: El prototipo original y sus imágenes se encuentran en `linoa-studio/`.
- **Decisión**: Mantener `linoa-studio/` intacto como referencia histórica y copiar sus activos gráficos aprobados como conceptuales a `public/images/`.
- **Consecuencias**: No se pierde ninguna referencia previa durante la migración.

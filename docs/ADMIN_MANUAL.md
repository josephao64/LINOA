# Manual de Administración — LINOA Studio

## 1. Acceso y roles
Ingresar en `/admin/login`. Cada módulo y acción es validada en el servidor según el rol del usuario:
- **Administrador (`admin`)**: Acceso completo a todos los módulos, configuración comercial y auditoría.
- **Catálogo (`catalog`)**: Crear y editar productos, colecciones, acabados y subir fotografías. No puede ver clientes ni modificar configuración global.
- **Ventas (`sales`)**: Gestionar cotizaciones, registrar montos finales, cambiar estados y consultar clientes. No puede modificar el catálogo ni configuración.
- **Auditoría (`auditor`)**: Consulta de solo lectura en resumen, catálogo, cotizaciones y registro de auditoría.

## 2. Gestión de productos
- **Borradores vs. Publicados**: Todo producto nuevo inicia en estado `draft` (borrador) y no es visible en el sitio público hasta cambiar su estado a `published`.
- **Precios**: Ingresar el precio en Quetzales (GTQ). Si el mueble aún no tiene precio oficial, dejar el campo vacío: el sistema almacenará `null` y mostrará **«Consultar precio»** (nunca `Q0`).
- **SKU y Slug**: Son únicos. El sistema bloqueará duplicados automáticamente.
- **Imágenes**: Solo se aceptan archivos `WebP`, `JPEG` o `PNG` de hasta `5 MB`.

## 3. Seguimiento de cotizaciones
Flujo de estados permitido:
`Nueva` → `En revisión` → `Cotizada` → `Aceptada` / `Rechazada` → `Cerrada`.

Cada cambio de estado registra responsable, fecha/hora y nota en el historial de la cotización y en el registro de auditoría.

## 4. Configuración de WhatsApp
En **Configuración**, ingresar el número en formato internacional sin signos (por ejemplo `50255551234`). Si el campo queda vacío, el sitio público permitirá registrar y copiar la solicitud sin romper el flujo.

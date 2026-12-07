# LINOA Studio — prototipo funcional local

Abre `index.html` en un navegador o sirve el directorio con `python -m http.server 8080`. No necesita instalar dependencias. El archivo HTML autónomo entregado por separado incluye las imágenes y el código en un único archivo.

## Funciones implementadas
Inicio responsive, colecciones, catálogo con filtros, fichas con zoom, configurador esquemático, cesta, mensajes de WhatsApp, contacto, panel local de administración, gestión de productos, imágenes, categorías, acabados, precios, disponibilidad, solicitudes y estadísticas de visitas. Exportación/importación JSON. El teléfono de WhatsApp se configura en Administración > Configuración.

## Límites y siguiente fase
Esta entrega es HTML/CSS/JS sin servidor para permitir una prueba inmediata. El panel no tiene autenticación real y NO debe publicarse como administración de producción. Los datos y estadísticas son locales por navegador, no se comparten entre usuarios. El envío a WhatsApp requiere configurar el teléfono y que el cliente pulse enviar. No hay pagos ni seguimiento de pedidos, visualizador 3D real, base de datos, SEO individual del servidor ni inventario cuantitativo. Las imágenes son recortes de las referencias aportadas, los nombres son ejemplos y los precios/medidas oficiales quedan vacíos. El esquema no es a escala y sus cotas no validan la viabilidad del mueble. Se usó una extracción del logotipo de las referencias; sustituir por SVG original cuando esté disponible. Las fuentes web tienen alternativas locales si no hay conexión.

## Migración a producción
Usar Nuxt/Vue 3/TypeScript y Pinia, migrar componentes y rutas hash a rutas reales, integrar Firebase Auth con roles y reglas, Firestore para productos/colecciones/cotizaciones/clientes, Storage para fotos, funciones de servidor para validar solicitudes, SEO y datos estructurados con precios reales, consentimiento y aviso de privacidad, pruebas e integración de pagos/entregas si corresponde. Configurar un dominio y HTTPS. No almacenar datos sensibles en la demo.

Skill de referencia: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md

# DESIGN.md — Sistema de diseño de LINOA Studio

## Esencia de marca
- **Nombre**: LINOA Studio
- **Eslogan**: *La elegancia de lo simple*
- **Origen**: Jalapa, Guatemala
- **Valores**: Simplicidad, funcionalidad, calidez, minimalismo y elegancia.

## Paleta de color (Tokens)
| Token | Nombre | HEX | Uso principal |
| :--- | :--- | :--- | :--- |
| `--color-paper` | Papel cálido | `#FCF8F3` | Superficie principal de lectura |
| `--color-ivory` | Marfil | `#F7ECE0` | Fondos de hero, paneles, tarjetas de resumen y CTA |
| `--color-sand` | Arena | `#E4D4C3` | Bloques editoriales, fondos de imagen y hover sutil |
| `--color-gold` | Dorado suave | `#C9A46A` | Líneas finas, ornamentos y subrayados (nunca texto de bajo contraste) |
| `--color-ink` | Café espresso | `#392415` | Texto principal, botones primarios y pie de página |
| `--color-olive` | Verde oliva | `#858970` | Acentos secundarios y estados naturales/disponibilidad |
| `--color-muted` | Marrón suave | `#6B5849` | Texto secundario con contraste >= 4.5:1 sobre papel/marfil |
| `--color-line` | Borde cálido | `#D8C9B8` | Divisores de 1 px y contornos de inputs |

## Tipografía
- **Titulares y display**: `Bodoni Moda` (fallback: `Didot, "Times New Roman", serif`). Interlineado ajustado (`1.04–1.18`), tracking `-0.025em` a `-0.035em`.
- **Cuerpo, navegación y controles**: `Jost` (fallback: `system-ui, -apple-system, sans-serif`). Tamaño base `16px`, interlineado `1.55`.
- **Logotipo**: Activo gráfico independiente (`public/images/logo.png`, listo para sustituir por `logo.svg` oficial).

## Espaciado y layout
- Escala: `4, 8, 12, 16, 24, 32, 48, 64, 96 px`.
- Contenedor máximo: `1280 px` (hero editorial hasta `1440–1600 px`).
- Márgenes laterales: `20 px` en móvil, `48–64 px` en escritorio.
- Bordes: Rectos (`0–2 px`) o radio sutil (`2–6 px`). Contornos de `1 px`, sin sombras pesadas ni cristal.
- Animaciones: controles a `150 ms`, menú/búsqueda a `200 ms` y zoom a `240 ms` al abrir con puntero. Portada con entrada coordinada de texto a `480 ms` (desfases de `60 ms`) y fotografía a `650 ms`; imágenes de tarjetas con zoom sutil `1.025` a `280 ms` al hover. Curva `cubic-bezier(0.23, 1, 0.32, 1)`. Sin bucles decorativos ni apariciones repetidas al desplazarse. Respetar `prefers-reduced-motion`; aperturas por teclado inmediatas. Animaciones añadidas a petición del usuario, sin ejecutar pruebas finales.

## Fotografía y proporciones
- Presentación de marca restaurada por petición expresa: logo monumental antes de la portada, entrada coordinada, marco arquitectónico y acentos arena/dorado/espresso. El logo se reduce y desplaza suavemente al salir de pantalla mediante CSS scroll-driven, con presentación estática en navegadores sin soporte y bajo movimiento reducido. No bloquea navegación ni controla el desplazamiento del usuario.
- Portada dividida en texto y fotografía en escritorio, apilada en móvil. El título usa `heroTitle` de la configuración; el logotipo se conserva en la cabecera. Mantener visible la nota `"Referencia conceptual"` en las imágenes de referencia.
- Tarjetas de colección: relación `4:5` en escritorio y `4:3` en móvil.
- Tarjetas de producto y galería: relación `4:5` o `1:1` / `1.2:1`.
- Siempre definir `alt` descriptivo, `width`/`height` o `aspect-ratio` para prevenir CLS (`<= 0.1`), y `loading="lazy"` bajo el primer pliegue.

## Accesibilidad (WCAG 2.2 AA)
- Enlace `"Ir al contenido"` (`skip-link`) visible al enfocar.
- Foco visible de alto contraste (`2px solid #795B2D`, `outline-offset: 3px`).
- Contraste mínimo `4.5:1` en texto normal y `3:1` en texto grande/controles.
- Menú móvil, modal de zoom y pestañas con atributos ARIA correctos y cierre con tecla `Escape`.
- El zoom usa un diálogo nativo: bloquea el contenido de fondo, protege el foco y lo devuelve al botón de apertura al cerrar. Menú y búsqueda son desplegables; `Escape` devuelve el foco a su control.
- Campos de al menos `16 px`, altura de `48 px` y borde `#A18B73`; controles de iconos y enlaces independientes con área de al menos `44 px`. Los efectos hover se limitan a dispositivos que admiten hover.
- Las fotografías ausentes tienen un estado explícito, sin inventar imágenes de producto. Nombres y metadatos largos se ajustan sin ocultar contenido ni desbordar.
- Las solicitudes conservan consentimiento e idempotencia; WhatsApp y la copia automática siempre tienen respaldo de texto seleccionable. Ningún mensaje confirma un envío externo que no se haya verificado.

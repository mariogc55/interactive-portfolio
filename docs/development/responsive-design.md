# Diseño adaptable RF-030

RF-030 utiliza CSS nativo con tokens, Grid, Flexbox, unidades relativas, `min()`, `max()` y `clamp()`. No detecta dispositivos por user agent, no añade dependencias y no crea implementaciones separadas por dispositivo.

## Decisiones centralizadas

Los tokens adaptables están en `src/styles/tokens.css`:

- `--layout-gutter`: margen fluido del contenedor.
- `--section-space`: espaciado vertical fluido.
- `--font-size-body` y `--font-size-display`: escalas tipográficas fluidas.
- `--content-max-width`: límite de lectura en pantallas grandes.
- `--touch-target-min`: objetivo mínimo aproximado de 44 píxeles CSS.

Los estilos de [AppShell.module.css](../../src/components/AppShell.module.css), [Navigation.module.css](../../src/components/navigation/Navigation.module.css) y [App.module.css](../../src/app/App.module.css) consumen esos tokens.

## Puntos de adaptación

- Base fluida: contenedores con ancho máximo y gutter proporcional.
- `max-width: 48rem`: navegación en columna, menú refluido, secciones sin altura mínima rígida y tarjetas con menor padding.
- `min-width: 64rem`: proyectos organizados en dos columnas cuando el ancho disponible lo permite.
- `clamp()`: tipografía, gutters, separación vertical y marcador decorativo.
- Grid/Flexbox: habilidades y proyectos se reorganizan sin duplicar markup.
- `overflow-wrap: anywhere`: textos extensos no fuerzan overflow horizontal.

## Navegación y accesibilidad

La navegación mantiene enlaces nativos, fragmentos, historial y teclado. Los enlaces tienen un objetivo mínimo aproximado de 44 píxeles CSS, el foco es visible y el enlace para saltar al contenido permanece disponible. No se bloquean zoom u orientación. `prefers-reduced-motion` continúa controlando las transiciones mediante los tokens existentes.

## Integración gráfica futura

La capa HTML conserva un contenedor CSS estable y separa sus dimensiones del futuro viewport gráfico. El motor posterior deberá leer el tamaño disponible del contenedor/viewport, considerar la relación de aspecto y la densidad de píxeles, y superponerse sin bloquear navegación ni contenido. RF-030 no implementa canvas, WebGL, PixiJS, GSAP, escenas, partículas, físicas, audio ni adaptación de calidad gráfica.

## Matriz verificada

Playwright verifica Chromium con viewports emulados de:

`320x568`, `390x844`, `844x390`, `768x1024`, `1024x768`, `1366x768`, `1440x900`, `1920x1080`, `2560x1440` y `3840x2160`.

También existe un proyecto con capacidades táctiles emuladas en `390x844`. Estas comprobaciones son emulación de viewport/capacidades en Chromium; no certifican dispositivos físicos, televisores reales, Safari, Edge o Firefox.

Para validar un nuevo dispositivo, ejecutar `npm run test:e2e`, registrar viewport, navegador, sistema operativo, DPR y capacidades de entrada, y distinguir los resultados emulados de cualquier prueba física.

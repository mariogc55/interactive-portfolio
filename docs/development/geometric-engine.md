# Motor geométrico RF-002

RF-002 incorpora `pixi.js` **8.24.0**, release estable de la rama v8 y distribuida bajo licencia MIT. PixiJS se usa como dependencia de producción para el adaptador de renderizado; no se incorpora GSAP ni otra librería gráfica.

## Arquitectura

- `src/core/geometry/types.ts`: modelos independientes de React, DOM y PixiJS.
- `src/core/geometry/validation.ts`: validación de transformaciones, estilos, dimensiones y primitivas.
- `src/core/geometry/composition.ts`: composición estática inicial y reusable.
- `src/infrastructure/graphics/pixi/pixi-graphics-renderer.ts`: adaptador PixiJS, ciclo de vida y renderizado.
- `src/components/graphics/GeometricScene.tsx`: integración React, inicialización asíncrona y cleanup.
- `src/components/graphics/GeometricScene.module.css`: capa no interactiva superpuesta al contenido.

El núcleo geométrico no depende de PixiJS. El adaptador traduce los modelos a `Graphics` y `Container` de PixiJS.

## Corrección de posicionamiento

La primera validación manual detectó que las figuras aparecían como un arco recortado en la esquina superior izquierda. La causa raíz era que el grupo raíz usaba el origen `(0, 0)` del stage PixiJS, que coincide con la esquina del canvas; los límites negativos de la composición quedaban fuera del framebuffer.

La capa `GeometricScene` proporciona al renderer una configuración de layout: el stage se posiciona en centro-derecha para contenedores amplios, centrado para contenedores compactos y con escala proporcional de un espacio lógico de 320×320. El renderer solo consume esa configuración y no conoce breakpoints ni reglas de la sección de inicio. El `ResizeObserver` vuelve a calcular el layout cuando cambia el contenedor. Las figuras conservan coordenadas lógicas relativas al stage, sin depender de coordenadas globales ni del tamaño de un dispositivo concreto.

La prueba E2E comprueba dimensiones CSS e internas del canvas, límites dentro de `GeometricScene`, ausencia de recortes y redimensionamiento entre viewports. La composición real fue comprobada en Chromium con canvas operativo.

## Primitivas y API

Las primitivas disponibles son círculos, elipses, cuadrados, rectángulos, triángulos, polígonos regulares y segmentos de línea. Cada figura tiene un ID estable, transformación (`x`, `y`, `rotation`, `scaleX`, `scaleY`) y estilo (`fill`, `stroke`, `strokeWidth`, `opacity`, `visible`). Las composiciones pueden agrupar nodos mediante `GeometryGroup`.

`validateGeometry()` rechaza coordenadas no finitas, escalas inválidas, dimensiones no positivas, polígonos con menos de tres lados y segmentos degenerados.

`PixiGraphicsRenderer` expone `mount`, `render` y `destroy`. Mantiene los objetos por ID, evita reconstruir la composición en cada render y libera el canvas y recursos propios durante `destroy()`.

## Renderizado y resolución

PixiJS v8 se inicializa con `new Application()` y `await app.init({ preference: 'webgl' })`. La resolución usa `devicePixelRatio` limitada a un máximo de 2 para evitar asignaciones excesivas en pantallas de alta densidad. El contenedor CSS determina el tamaño visible; las coordenadas geométricas permanecen en unidades lógicas independientes del framebuffer.

La composición es estática: se renderiza al inicializar y no crea un ticker ni un bucle continuo. El futuro sistema de actualización por fotogramas deberá coordinarse con RF-006/RF-020 y evitar publicaciones o renderizados redundantes.

## Integración React y fallback

`GeometricScene` inicializa el renderer en un efecto, controla inicialización pendiente, StrictMode, errores y desmontaje. `AppShell` conserva la decoración CSS estática únicamente en Inicio hasta que PixiJS confirma su inicialización; si WebGL no está disponible o falla la inicialización, el contenido HTML y la decoración alternativa permanecen disponibles solo en esa sección. Al navegar a Perfil, Habilidades o Proyectos el fallback se oculta junto con la escena.

El canvas tiene `aria-hidden`, `pointer-events: none` y no bloquea navegación, foco, scroll ni contenido profesional. No se depende del canvas para comunicar información esencial.

## Validación y cobertura

Las pruebas unitarias cubren modelos y validaciones. Las pruebas de integración usan mocks justificados para el ciclo de vida del adaptador en jsdom; las pruebas E2E validan el canvas y la composición real en Chromium cuando WebGL está operativo. La matriz E2E completa pasó 82/82 casos en viewports emulados y capacidades táctiles emuladas.

El build base anterior tenía un entry JavaScript de aproximadamente 228 kB. Después de PixiJS, el entry principal es de aproximadamente 476 kB y se generan chunks adicionales de renderer. Este impacto queda registrado para futuras optimizaciones o carga diferida.

## Pendiente

RF-002 no implementa animaciones, GSAP, partículas, personajes, física, escenas, audio, interacción del cursor ni adaptación dinámica de calidad. Esas integraciones pertenecen a RF/RNF posteriores.

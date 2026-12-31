# interactive-portfolio

Portafolio personal interactivo construido con TypeScript, React y una arquitectura modular.

## Requisitos

- Node.js 24 LTS
- npm 11 o posterior

## Instalación

```bash
npm ci
```

## Desarrollo local

```bash
npm run dev
```

Vite mostrará la URL local en la terminal.

## Validaciones

```bash
npm run typecheck
npm run lint
npm run format:check
```

## Pruebas automatizadas

```bash
npm run test
npm run test:watch
npm run test:coverage
npm run test:e2e
npm run test:performance
```

Las pruebas unitarias y de integración usan Vitest con jsdom y React Testing Library. Las pruebas E2E y de accesibilidad usan Playwright y axe-core contra una previsualización de producción bajo `/interactive-portfolio/`. `test:e2e` compila antes de iniciar el servidor de previsualización. La primera ejecución E2E requiere instalar Chromium con `npx playwright install chromium`; los navegadores se almacenan fuera del repositorio.

## Integración continua

El workflow [Continuous Integration](./.github/workflows/ci.yml) se ejecuta en Pull Requests y pushes dirigidos a `dev` o `main`, usando Ubuntu 24.04 y Node.js 24.24.0. Instala dependencias con `npm ci` y ejecuta typecheck, lint, formato, build, pruebas, cobertura, E2E con Chromium y auditorías npm. Las ejecuciones obsoletas del mismo Pull Request o rama se cancelan.

Los informes de cobertura y Playwright se conservan como artefacto temporal durante 7 días cuando se generan. Un fallo debe corregirse reproduciendo localmente el comando indicado en el job, revisando sus logs y repitiendo las validaciones antes de actualizar el Pull Request. Este workflow todavía no se declara como control obligatorio de protección de ramas.

## Compilación y previsualización

```bash
npm run build
npm run preview
```

La compilación utiliza la base `/interactive-portfolio/` para la futura publicación como sitio de proyecto en GitHub Pages.

## Sistema visual RF-005

La identidad visual inicial usa fondo negro absoluto (`#000000`), naranja de acento (`#FF7900`), texto principal (`#F5F5F5`) y texto secundario (`#B8B8B8`). Los colores, tipografías, escalas fluidas, espaciados, radios, profundidad y movimiento se centralizan en [tokens.css](./src/styles/tokens.css).

Los estilos específicos de la interfaz usan CSS Modules en [App.module.css](./src/app/App.module.css) y [AppShell.module.css](./src/components/AppShell.module.css). [global.css](./src/styles/global.css) se limita a tokens importados, normalización, foco visible y fundamentos de movimiento reducido. La decoración geométrica actual es estática, no bloquea eventos y no sustituye futuras implementaciones del motor gráfico.

Para revisar el sistema visual en las resoluciones E2E configuradas:

```bash
npm run test:e2e
```

## Gestión de contenido RF-029

El contenido administrable se mantiene en [`src/content/`](./src/content/) con modelos estrictos y datos estáticos locales. La organización, los campos obligatorios y opcionales, la política de enlaces, la migración desde la fuente autorizada y el procedimiento de actualización están documentados en [`content-management.md`](./docs/development/content-management.md). Solo se conserva el contenido autorizado actualmente disponible; las categorías sin información permanecen vacías.

## Navegación RF-022

La navegación usa enlaces HTML nativos y fragmentos de URL, sin dependencias adicionales. El modelo y las decisiones de accesibilidad están documentados en [`navigation.md`](./docs/development/navigation.md). Actualmente están disponibles Inicio, Perfil, Habilidades y Proyectos; no se muestran enlaces a categorías sin contenido autorizado.

## Diseño adaptable RF-030

El diseño adaptable utiliza tokens fluidos, CSS Grid, Flexbox, media queries y `clamp()` sin detectar dispositivos por user agent. La estrategia, los puntos de adaptación, la matriz de viewports y las limitaciones de emulación están documentados en [`responsive-design.md`](./docs/development/responsive-design.md). Para validar el comportamiento:

```bash
npm run test:e2e
```

## Sistema de eventos RF-020

El bus tipado e independiente de React está documentado en [`event-system.md`](./docs/development/event-system.md). La integración actual publica notificaciones de navegación sin sustituir los enlaces nativos ni el estado visual. Los demás dominios de eventos permanecen pendientes hasta que exista una integración funcional autorizada.

## Motor geométrico RF-002

El motor usa PixiJS `8.24.0` como dependencia de producción. Su arquitectura, primitivas, adaptador, fallback y coste inicial de bundle están documentados en [`geometric-engine.md`](./docs/development/geometric-engine.md). La composición actual es estática y no implementa todavía animaciones, audio, física, partículas ni personajes.

## Gestión de recursos gráficos RF-007

El catálogo y el ciclo de vida de definiciones e instancias están documentados en [`resource-management.md`](./docs/development/resource-management.md). El emblema geométrico de RF-002 se registra como recurso reutilizable y cada uso crea una instancia independiente.

## Motor de animaciones RF-006

La arquitectura del adaptador GSAP, contratos, secuencia continua de la escena, pausa accesible, movimiento reducido y cleanup está documentada en [`animation-engine.md`](./docs/development/animation-engine.md). La repetición indefinida es específica de Inicio; el contrato global sigue admitiendo animaciones finitas.

La documentación técnica se encuentra en [`docs/`](./docs/).

## Gestión de escenas RF-017

El administrador tipado y agnóstico de escenas está documentado en [`scene-management.md`](./docs/development/scene-management.md). Coordina activación, pausa, reanudación, cancelación de solicitudes obsoletas y liberación de recursos. La escena `home` integra la composición geométrica, el registro gráfico, PixiJS y GSAP; las secciones restantes usan definiciones vacías mínimas para demostrar el ciclo de vida sin anticipar su diseño definitivo.

## Transiciones entre escenas RF-018

La arquitectura está documentada en [`scene-transitions.md`](./docs/development/scene-transitions.md). [`SceneTransitionController`](./src/core/scenes/scene-transition-controller.ts) coordina entradas y salidas breves con GSAP, cancela transiciones obsoletas en navegaciones consecutivas y respeta `prefers-reduced-motion` sin bloquear enlaces, hashes, historial ni scroll.

## Animaciones vinculadas al desplazamiento RF-019

La arquitectura está documentada en [`scroll-animations.md`](./docs/development/scroll-animations.md). [`ScrollAnimationController`](./src/infrastructure/scroll/scroll-animation-controller.ts) usa progreso normalizado, `requestAnimationFrame` e `IntersectionObserver` para aplicar efectos progresivos y reversibles en las secciones sin scroll hijacking, audio automático ni conflictos con RF-018.

## Sección Inicio RF-023

La composición definitiva de Inicio está documentada en [`home-section.md`](./docs/development/home-section.md). Presenta el nombre real `Mario Guerrero`, el título profesional autorizado y su resumen, junto al emblema geométrico aprobado. Reutiliza los motores existentes sin duplicar canvas, listeners o loops, conserva audio, navegación, scroll nativo, responsive y movimiento reducido.

## Interacción con el cursor RF-003

La interacción de cursor está documentada en [`cursor-interaction.md`](./docs/development/cursor-interaction.md). Usa Pointer Events, coordenadas locales y normalizadas, velocidad, dirección, proximidad, entrada/salida y agrupación por `requestAnimationFrame`. La escena `home` aplica desplazamientos decorativos limitados a las figuras sin interferir con la animación GSAP existente, los controles HTML ni el contenido accesible.

## Interacción multidispositivo RF-031

La arquitectura multidispositivo está documentada en [`multidevice-interaction.md`](./docs/development/multidevice-interaction.md). Extiende los contratos de RF-003 para mouse/trackpad, touch, lápiz y teclado mediante Pointer Events, con política determinista para contactos simultáneos, limpieza de ciclo de vida y conservación del scroll, zoom y controles nativos.

## Actividad y visibilidad RF-021

La gestión de actividad, foco y visibilidad está documentada en [`activity-visibility.md`](./docs/development/activity-visibility.md). Usa un umbral provisional configurable de 30 segundos, Page Visibility API y eventos tipados sin detener la rotación aprobada únicamente por inactividad. La animación decorativa se pausa ante visibilidad oculta, foco perdido, pausa manual, movimiento reducido o escena no disponible.

## Generación procedural RF-008

La API determinista de generación procedural está documentada en [`procedural-generation.md`](./docs/development/procedural-generation.md). Permite crear composiciones geométricas configurables con semillas, distribuciones y límites, y reutilizarlas mediante `GraphicalResourceRegistry` sin añadir una demostración visual permanente al Inicio.

## Sistema de partículas RF-009

El sistema de partículas geométricas está documentado en [`particle-system.md`](./docs/development/particle-system.md). Usa un pool finito, emisores configurables y una emisión temporal discreta al interactuar con el emblema, sin añadir tickers, canvas ni elementos permanentes.

## Calidad gráfica adaptable RF-032

La arquitectura de perfiles y adaptación dinámica está documentada en [`graphics-quality.md`](./docs/development/graphics-quality.md). Aplica perfiles `reduced`, `medium` y `high` con DPR máximo 1.0, 1.5 y 2.0, respectivamente, usando muestras válidas de frames, histéresis y cooldown sin alterar las dimensiones lógicas del emblema.

## Transformación de figuras RF-010

El núcleo de transformación geométrica está documentado en [`geometric-transformation.md`](./docs/development/geometric-transformation.md). Remuestrea contornos por perímetro, alinea orientación y punto inicial, interpola sus vértices con progreso normalizado y mantiene límites finitos. Es independiente de React, DOM, PixiJS y GSAP; el renderer solo recibe contornos cuando una escena lo solicita. No modifica el emblema aprobado ni añade una demostración permanente.

## FÃ­sica bÃ¡sica RF-016

El sistema fÃ­sico opt-in estÃ¡ documentado en [`basic-physics.md`](./docs/development/basic-physics.md). Usa un mundo 2D propio con paso fijo, cuerpos cÃ­rculo/caja, gravedad, fuerzas, impulsos, lÃ­mites y colisiones bÃ¡sicas. No se activa en el emblema de Inicio ni aÃ±ade controles o demostraciones permanentes.

## ConstrucciÃ³n de personajes RF-011

La arquitectura de personajes geomÃ©tricos estÃ¡ documentada en [`geometric-characters.md`](./docs/development/geometric-characters.md). Permite definir partes jerÃ¡rquicas reutilizables, pivotes, transformaciones locales, orden de renderizado e instancias independientes sobre las primitivas existentes. Se mantiene opt-in y no aÃ±ade personajes permanentes a Inicio.

## Comportamiento de personajes RF-012

La máquina de comportamiento agnóstica está documentada en [`character-behavior.md`](./docs/development/character-behavior.md). Gestiona estados, acciones, transiciones por eventos o tiempo, prioridad, guards, pausa, cancelación y destrucción por instancia sobre `CharacterInstance`, sin ticker ni elementos permanentes en producción.

## Seguimiento de personajes RF-013

La arquitectura de seguimiento está documentada en [`character-tracking.md`](./docs/development/character-tracking.md). Permite adquirir y liberar objetivos, orientar sensores u ojos, desplazar cabeza o cuerpo con suavizado independiente del delta, límites, zona muerta, aproximación, pausa, cancelación y destrucción. Es opt-in, agnóstica y no añade personajes ni controles visibles a Inicio.

## Sistema de audio RF-004

La arquitectura de audio está documentada en [`audio-system.md`](./docs/development/audio-system.md). Usa un núcleo tipado y un adaptador Web Audio API, requiere desbloqueo explícito por interacción del visitante, separa volúmenes de música/efectos, limita concurrencia y libera todos los recursos. La aplicación real integra un efecto breve al click intencional del emblema y un control accesible discreto de activar/silenciar, sin audio automático ni música de fondo.

## Reacciones de personajes RF-014

La arquitectura está documentada en [`character-reactions.md`](./docs/development/character-reactions.md). Perfil integra un personaje geométrico original que reutiliza construcción, comportamiento, seguimiento y reacciones ante pointer/touch/teclado, sin modificar el emblema de Inicio.

## Comportamiento autónomo RF-015

La arquitectura está documentada en [`character-autonomy.md`](./docs/development/character-autonomy.md). El personaje de Perfil ejecuta un ciclo autónomo configurable de reposo, exploración delimitada, gestos y transformaciones ocasionales mediante [`CharacterAutonomyController`](./src/core/characters/character-autonomy.ts). La interacción del visitante interrumpe la autonomía, restaura la composición y permite una recuperación pausada. No se reproduce audio autónomo, no se añaden controles ni personajes adicionales y se respetan visibilidad, foco, movimiento reducido y cleanup.

## Sección Perfil RF-024

La sección de Perfil presenta el título, resumen e intereses autorizados desde [`site.ts`](./src/content/site.ts), con una composición responsive separada de Inicio. El personaje geométrico modular reutiliza el constructor, seguimiento, reacciones y autonomía existentes en un único renderer; su diseño, estados y validación están documentados en [`profile-section.md`](./docs/development/profile-section.md).

## Sección Proyectos RF-026

La sección de Proyectos presenta seis registros verificados desde [`site.ts`](./src/content/site.ts), con composición geométrica responsive, categorías filtrables, detalles expandibles, tecnologías y enlaces externos. Su contrato de contenido, interacción, accesibilidad, movimiento reducido y validación están documentados en [`projects-section.md`](./docs/development/projects-section.md).

## Sección Habilidades RF-025

La sección de Habilidades agrupa todos los registros autorizados de [`site.ts`](./src/content/site.ts) por sus categorías existentes y los presenta en una cuadrícula responsive con marcas geométricas CSS, foco accesible y selección por teclado/touch. La arquitectura y la validación están documentadas en [`skills-section.md`](./docs/development/skills-section.md), sin añadir canvases, renderers ni dependencias.

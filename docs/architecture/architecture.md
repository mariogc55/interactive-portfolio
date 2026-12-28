# Arquitectura de software

## Alcance y decisiones

Portafolio profesional de una sola página, desarrollado como aplicación frontend estática, con experiencia visual geométrica en negro absoluto y naranja. El contenido debe ser útil sin motor gráfico ni audio. No requiere servidor propio, autenticación, base de datos ni microservicios. GitHub Pages será el destino del nuevo sitio, independiente del portafolio anterior hasta que se autorice una transición.

Combinación de arquitectura modular por capas, componentes, eventos, composición jerárquica y adaptadores de infraestructura. Véanse los [requisitos funcionales](../requirements/functional-requirements.md), [requisitos no funcionales](../requirements/non-functional-requirements.md) y el [stack tecnológico](../development/technology-stack.md).

## Vista lógica

```mermaid
flowchart TD
  U[Visitante] --> UI[Presentación React, HTML y CSS]
  UI --> A[Capa de aplicación]
  A --> E[Motor interactivo]
  E --> C[Núcleo TypeScript y contratos]
  A --> C
  A --> I[Adaptadores de infraestructura]
  I --> C
  I --> P[PixiJS, GSAP, APIs del navegador]
  A --> D[Contenido autorizado]
```

La dependencia de código apunta hacia contratos y lógica pura. El motor coordina adaptadores mediante interfaces, no mediante imports del renderer concreto. La aplicación compone las implementaciones. No hay dependencia de React en el núcleo ni importación de PixiJS o GSAP desde él. La presentación no actualiza cada transformación gráfica en su estado de React.

| Capa / carpeta | Responsabilidad |
| --- | --- |
| app | Inicialización, composición de dependencias y coordinación de ciclo de vida |
| components | Componentes de interfaz reutilizables |
| features | Secciones, navegación, controles y preferencias de usuario |
| core | Geometría, matemática, física básica, eventos tipados y contratos sin DOM o librerías gráficas |
| engine | Gestión de escena, animación, personajes, partículas y recursos, usando contratos |
| infrastructure | Renderizado PixiJS, animación GSAP, adaptadores de entrada, audio y persistencia del navegador |
| content | Datos autorizados, desacoplados de presentación y gráficos |
| hooks | Integración reusable con React y ciclo de vida |
| styles | Tokens de diseño, layout responsive, movimiento reducido |
| shared | Utilidades realmente compartidas, sin dependencias inversas |
| assets | Recursos locales autorizados |
| tests | Pruebas por nivel y evidencia |
| docs | Especificaciones, ADR, estándares y trazabilidad |

## Estructura objetivo

Crear cada archivo o carpeta cuando exista una necesidad concreta. No generar estructuras vacías.

```text
interactive-portfolio/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   └── deploy.yml
│   └── dependabot.yml
├── docs/
│   ├── requirements/
│   ├── architecture/decisions/
│   ├── development/
│   └── testing/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── home/
│   │   ├── profile/
│   │   ├── skills/
│   │   ├── projects/
│   │   ├── experience/
│   │   ├── contact/
│   │   └── settings/
│   ├── core/
│   │   ├── geometry/
│   │   ├── mathematics/
│   │   ├── physics/
│   │   ├── events/
│   │   └── contracts/
│   ├── engine/
│   │   ├── animation/
│   │   ├── characters/
│   │   ├── particles/
│   │   ├── scenes/
│   │   └── resources/
│   ├── infrastructure/
│   │   ├── rendering/
│   │   ├── animation/
│   │   ├── audio/
│   │   ├── input/
│   │   └── storage/
│   ├── assets/
│   │   ├── audio/
│   │   ├── images/
│   │   └── fonts/
│   ├── content/
│   ├── hooks/
│   ├── styles/
│   ├── shared/
│   └── main.tsx
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── accessibility/
│   └── performance/
├── .editorconfig
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── README.md
```

## Patrones a aplicar cuando aporten valor

| Patrón | Uso |
| --- | --- |
| Composite | Figuras, partes y personajes jerárquicos |
| Factory | Construcción configurable de primitivas y personajes |
| Observer | Eventos tipados, suscripciones con limpieza |
| State | Comportamientos y transiciones de personajes |
| Strategy | Selección y cambios de calidad gráfica |
| Adapter | PixiJS, GSAP y APIs del navegador |
| Object Pool | Reutilización de partículas de alto recambio cuando las métricas lo justifiquen |
| Repository | Acceso al contenido o preferencias si realmente simplifica la lógica |

Evitar una jerarquía innecesaria de clases y abstracciones de un solo uso. Preferir composición. Los componentes de una figura pueden contener otros componentes, sin ciclos de referencias y con propiedad definida de recursos compartidos.

## Entrada y eventos

```mermaid
flowchart LR
  A[Mouse, teclado, toque o mando compatible] --> B[Adaptador de entrada]
  B --> C[Estado de entrada normalizado]
  C --> D[Motor de comportamientos]
  D --> E[Personajes]
  D --> F[Partículas y animación]
  D --> G[Eventos de audio]
```

Normalizar posición, velocidad, dirección, tipo de puntero y activación. Los controles HTML tienen prioridad: las escenas no pueden bloquear clics, navegación por teclado ni desplazamiento táctil. La entrada de alta frecuencia se lee en el ciclo gráfico; no provocar renderizados React ni emitir una avalancha de eventos por partícula en cada frame. Los eventos discretos coordinan audio, escena, estado y preferencias.

## Ciclo gráfico y recursos

- Un ciclo de actualización coordinado por instancia gráfica activa. Integrar el ticker de PixiJS, evitar bucles independientes duplicados y normalizar el tiempo transcurrido; limitar saltos después de inactividad.
- React monta y desmonta el contenedor. La infraestructura administra creación, redimensionamiento, renderizado y destrucción de la aplicación gráfica. No crear un canvas por cada figura.
- Flujo: entrada → estado y comportamiento → física/animación → render.
- GSAP controla secuencias y transformaciones complejas coordinadas; no debe escribir las mismas propiedades que el motor en un mismo instante sin una regla de propiedad o transición.
- Las definiciones geométricas y recursos compartidos son reutilizables; las instancias mantienen su propio estado. Administrar referencias y liberar recursos cuando ningún propietario los utiliza.
- Escenas con ciclo de creación, activación, pausa, reanudación y disposición. Ante cambios rápidos de sección, cancelar operaciones obsoletas y limpiar listeners y timelines.
- Controlar partículas, resolución interna, filtros y animaciones por perfil de calidad. Priorizar WebGL; considerar Canvas 2D según soporte de la versión validada. Siempre disponer de una alternativa HTML/SVG si el renderer no se inicializa. WebGPU no es obligatorio.
- Reducir trabajo cuando una escena no es visible; pausar actividad no esencial con pestaña oculta. Mantener navegación y contenido independientes.

## Audio y preferencias

Música original o autorizada reproducida mediante HTML Audio. Efectos mediante Web Audio API. Separar volumen de música, efectos y control general. Audio por autorización explícita del visitante, en una interacción válida del navegador, con tratamiento de rechazo de reproducción. Mantener música independiente de los cambios de sección. No requerir audio para comprender el contenido.

Persistencia local de preferencias no sensibles, con validación de datos, valores predeterminados y recuperación ante almacenamiento inaccesible o corrupto. Sin sistemas de seguimiento ni servicios externos no aprobados.

## Contenido, navegación e identidad visual

- Página única, anclajes y secciones semánticas. Enlaces directos funcionan bajo la ruta base del repositorio.
- Fondo #000000; naranja provisional #FF7900; texto claro de contraste adecuado; variables CSS centralizadas.
- Personajes formados por círculos, elipses, polígonos, rectángulos y triángulos de diferentes tipos. Animaciones y respuestas al cursor, clic, toque, desplazamiento e inactividad.
- Contenido de perfil, proyectos, habilidades, formación y contacto centralizado. No inventar ni publicar información personal; contenido disponible será proporcionado o aprobado por el propietario.
- Layout adaptable a teléfonos, tablets, computadores y pantallas grandes; interacción con teclado y mandos compatibles. Movimiento reducido y controles esenciales accesibles desde el primer incremento.
- Gestión de errores y fallback no deben reemplazar la navegación con bloqueos de carga.

## Despliegue

Compilar con Vite a dist/. Configurar el prefijo /interactive-portfolio/ mientras se aloje como sitio de proyecto. Si se autoriza migrar al dominio raíz, revisar la base y enlaces. Workflow de validación en pull requests; workflow de producción únicamente desde main y solo cuando se apruebe habilitar Pages. HTTPS y dependencias locales. No copiar ni cambiar el portafolio anterior.

## Verificación y decisiones pendientes

La estructura es una línea base de diseño, no evidencia de implementación. Validar las versiones concretas de PixiJS/GSAP, compatibilidad real, rendimiento y fallback con una prueba de concepto controlada en RF-002/RF-006; sin ampliar el alcance de la rama ni declarar otros RF completados. Registrar resultados y cambios en ADR. Las versiones de dependencias y perfiles de dispositivos se fijan durante el arranque técnico.

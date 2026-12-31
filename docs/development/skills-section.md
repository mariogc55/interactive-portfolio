# Sección Habilidades RF-025

La sección Habilidades consume directamente `siteContent.skills` y conserva todos los registros
autorizados. Las categorías se agrupan por el campo `category` existente, en el orden en que
aparecen en la fuente; no se añaden niveles, porcentajes, certificaciones ni competencias nuevas.

## Composición

`SkillsSection` presenta una cuadrícula responsive de categorías y un panel de contenido. La vista
general muestra los nombres de los 20 registros agrupados por categoría. Al seleccionar una
categoría, los controles permanecen visibles y el panel muestra una descripción técnica breve por
tecnología; al volver a activar la categoría se restaura la vista general.

Cada tarjeta usa una marca
geométrica CSS diferenciada (rombo, anillo, retícula, hexágono o señal) con los colores naranja y
naranja oscuro. La marca de Frameworks y herramientas usa dos módulos cuadrados desplazados para
conservar contornos completos en reposo e interacción. Las listas se distribuyen en dos columnas
en escritorio y una en pantallas estrechas para reducir espacio vertical sin cambiar el contenido.

La selección de categoría es un filtro real: concentra la lista elegida y permite restaurar todas
las categorías al volver a activar el mismo botón. Las transiciones son breves y se desactivan con
`prefers-reduced-motion`; no se crean canvas, renderer, personaje ni loop adicional.

## Interacción y accesibilidad

Cada categoría es un botón HTML con `aria-pressed`, `aria-controls` y foco visible. Al activarlo
mediante clic, touch, Enter o Space, filtra de forma reversible las listas; al activarlo de nuevo
se restauran todas. Las tecnologías no se eliminan del contenido autorizado ni se añaden
contadores, flechas o resúmenes redundantes. El efecto sonoro usa exclusivamente el recurso y el
gestor globales de RF-004, solo tras una interacción intencional y respetando Activar/Silenciar
sonido. No se reproduce audio por hover, scroll o autonomía.

## Conteos verificados

`siteContent.skills` contiene 20 registros únicos en cinco categorías: Fundamentos (1),
Inteligencia artificial (3), Lenguajes y marcado (7), Frameworks y herramientas (7) y Datos y
persistencia (2). El reporte de 17 habilidades no se reproduce en el estado actual del repositorio;
no existe una segunda fuente ni un filtro que descarte tres registros. Se conserva el inventario
de 20 y las pruebas verifican que los identificadores sean únicos.

La suite Playwright general contiene 26 casos y los ejecuta en 10 proyectos de viewport (260
ejecuciones). El proyecto táctil añade cuatro ejecuciones de `responsive.spec.ts`, para 264
ejecuciones en `npm run test:e2e`. Los dos fixtures reales se excluyen deliberadamente mediante
`testIgnore: '**/fixtures/**'` y se ejecutan aparte con `npm run test:character`; por tanto, no se
deshabilitaron pruebas necesarias, sino que se separó el entorno de fixture.

Las capturas de la revisión manual se guardan en `docs/evidence-rf-025-desktop.png`,
`docs/evidence-rf-025-details.png` y `docs/evidence-rf-025-mobile.png`. El navegador integrado mantuvo un viewport efectivo de
1009 × 768 incluso al solicitar 390 × 844; la adaptación móvil se verificó adicionalmente en las
reglas CSS y queda pendiente de una captura emulada por el runner Playwright.

## Evidencia

- Integración: `src/components/skills/SkillsSection.tsx` y `src/components/skills/SkillsSection.module.css`.
- Datos: `src/content/site.ts` y `src/content/models.ts`.
- Pruebas: `tests/integration/App.test.tsx` y `tests/e2e/skills.spec.ts`, además de las suites
  existentes de navegación, responsive, accesibilidad y visualización.

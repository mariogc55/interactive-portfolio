# Sección Inicio RF-023

RF-023 consolida Inicio como la entrada visual del portafolio usando el contenido autorizado de
`siteContent.profile`: nombre real, título profesional y resumen. La escena geométrica conserva el
emblema aprobado de RF-002/RF-006 y reutiliza PixiJS, GSAP, cursor, partículas, audio RF-004,
transiciones RF-018, scroll RF-019 y el fallback explícito del renderer.

## Jerarquía visual

En escritorio, el contenido profesional queda a la izquierda y la escena geométrica a la derecha.
En viewports compactos la composición se apila mediante el layout responsive existente. El fondo
negro, el naranja, el texto aprobado y el espacio del canvas se mantienen; no se añaden personajes,
controles ni decoraciones permanentes.

Inicio conserva la navegación HTML, los hashes, el foco, el scroll nativo y el acceso al contenido
sin depender de PixiJS. El interruptor global de audio sigue siendo el único control sonoro y las
partículas solo responden a interacciones intencionales.

## Animación y ciclo de vida

La bienvenida continua del emblema sigue siendo propiedad de `GeometricScene`/GSAP. RF-018 coordina
las entradas de sección y RF-019 aplica únicamente variables de scroll a nivel de sección; RF-023 no
crea un renderer, ticker, listener o bucle adicional. `prefers-reduced-motion` conserva una entrada
estática y el fallback aparece únicamente ante fallo real del renderer de Inicio.

## Evidencia

- Contenido y jerarquía: `src/app/App.tsx`, `src/app/App.module.css`.
- Escena: `src/components/graphics/GeometricScene.tsx` y `src/core/geometry/composition.ts`.
- Validación: `tests/integration/App.test.tsx`, `tests/e2e/smoke.spec.ts`,
  `tests/e2e/visual-identity.spec.ts` y `tests/e2e/responsive.spec.ts`.

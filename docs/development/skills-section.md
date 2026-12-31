# Sección Habilidades RF-025

La sección Habilidades consume directamente `siteContent.skills` y conserva todos los registros
autorizados. Las categorías se agrupan por el campo `category` existente, en el orden en que
aparecen en la fuente; no se añaden niveles, porcentajes, certificaciones ni competencias nuevas.

## Composición

`SkillsSection` presenta una cuadrícula responsive de categorías. Cada tarjeta mantiene la lista
completa de habilidades visible y usa una marca geométrica CSS diferenciada (rombo, anillo,
retícula, hexágono o señal) con los colores naranja y naranja oscuro. La composición no crea
canvas, renderer, personaje ni loop adicional.

## Interacción y accesibilidad

Cada categoría es un botón HTML con `aria-pressed` y foco visible. Al activarlo mediante clic,
touch, Enter o Space, se resalta reversiblemente la tarjeta y se actualiza el resumen de categoría
seleccionada; ninguna habilidad desaparece. Las transiciones CSS se desactivan con
`prefers-reduced-motion`. No se reproduce audio por hover, scroll o autonomía; el audio global
existente sigue controlado únicamente por su interruptor RF-004.

## Evidencia

- Integración: `src/components/skills/SkillsSection.tsx` y `src/components/skills/SkillsSection.module.css`.
- Datos: `src/content/site.ts` y `src/content/models.ts`.
- Pruebas: `tests/integration/App.test.tsx` y `tests/e2e/skills.spec.ts`, además de las suites
  existentes de navegación, responsive, accesibilidad y visualización.

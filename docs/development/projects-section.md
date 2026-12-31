# Sección Proyectos RF-026

La sección de Proyectos se implementa en [`ProjectsSection.tsx`](../../src/components/projects/ProjectsSection.tsx) como un componente reutilizable que recibe `ProjectContent` desde [`site.ts`](../../src/content/site.ts). La presentación mantiene la identidad geométrica negra y naranja mediante CSS Modules y no incorpora imágenes no verificadas.

## Contenido y evidencia

El catálogo contiene seis proyectos: Inventory Taker, RAG modelo en español, TeamTrack, Arquitectura de red de una empresa, RAG PDF Scanner Improved y Rick and Morty API con Vue y Axios. Cada registro conserva un resumen, categoría, tecnologías disponibles, propósito y enlaces HTTPS cuando existen.

Inventory Taker se verificó en su repositorio público: <https://github.com/mariogc55/inventory-taker>. Su README describe una aplicación Android para inventario, ventas, gastos, ganancias y reportes; `app/build.gradle.kts` confirma Kotlin/Compose, Room, CameraX, ML Kit, Ktor y Kotlin Serialization. No se modificó ese repositorio.

## Interacción y accesibilidad

- Los filtros se implementan con botones nativos y `aria-pressed`.
- Cada tarjeta expone un botón de detalles con `aria-expanded` y `aria-controls`.
- Los enlaces externos usan `target="_blank"`, `rel="noreferrer"` y conservan su URL declarada.
- Los botones cumplen el tamaño táctil mínimo del sistema y funcionan con teclado, mouse y touch.
- La interacción dispara el gestor global de audio existente sin reproducir audio automático.
- `prefers-reduced-motion: reduce` elimina transiciones y animaciones de esta sección.
- CSS Grid reorganiza la composición a una columna en pantallas estrechas.

## Validación

La cobertura funcional está en [`tests/integration/App.test.tsx`](../../tests/integration/App.test.tsx), [`tests/unit/site.test.ts`](../../tests/unit/site.test.ts) y [`tests/e2e/projects.spec.ts`](../../tests/e2e/projects.spec.ts). La auditoría E2E de accesibilidad usa axe-core sobre la aplicación de producción. Las capturas visuales y resultados de ejecución deben registrarse en el informe de la etapa, no en el repositorio.

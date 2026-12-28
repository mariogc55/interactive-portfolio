# ADR-003: Integración y despliegue controlados

**Estado:** Adoptada. Las ramas y el ruleset se configuraron; implementación de CI/CD pendiente.

## Contexto
Se exige trazabilidad por requisito, commits incrementales, revisión y publicación controlada.

## Decisión
main es producción, dev es integración y las ramas feature parten de dev actualizado. El ruleset protect-main-dev requiere pull requests, bloquea force push y eliminación, exige resolver conversaciones y permite únicamente merge commits. Sin excepciones ni aprobación externa obligatoria mientras haya un único mantenedor. Habilitar controles obligatorios cuando existan y no antes. GitHub Actions validará cambios y publicará únicamente versiones aprobadas en main.

## Alternativas
Desarrollo directo en main, ramas de larga duración con múltiples RF mezclados, squash de todos los commits. Se descartan inicialmente porque reducen trazabilidad o estabilidad.

## Consecuencias
Cada requisito puede revisarse de manera independiente. Los commits de feature se conservan en la integración. El mantenedor autoriza cada merge y el primer despliegue. GitHub CLI es opcional. El historial y la evidencia deben ser auténticos.

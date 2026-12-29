# Flujo de trabajo con Git y GitHub

## Ramas

- main: producción estable; no desarrollar directamente.
- dev: integración; no desarrollar directamente.
- feature/rf-XXX-descripcion: desarrollo de un requisito funcional desde dev actualizado.
- feature/rnf-XXX-descripcion: infraestructura o documentación de un RNF independiente.
- Las correcciones del requisito activo se hacen en su feature y se registran como fix; para correcciones posteriores integradas, crear una rama fix/rf-XXX-descripcion desde dev cuando proceda.

No crear todas las ramas por adelantado. No cambiar otros repositorios. No hacer force push, reescritura destructiva o eliminación no autorizada.

La configuración de protección adoptada es protect-main-dev (Active), con objetivos exactos main y dev, sin bypass, Restrict deletions, Block force pushes, Require a pull request before merging, 0 aprobaciones externas obligatorias, resolución de conversaciones y Merge como único método. Controles automatizados de CI se habilitarán tras implementar y ejecutar los workflows. Una revisión local no equivale a una aprobación externa independiente.

## Flujo de un requisito

1. Leer la especificación, RNF asociados, arquitectura, estándares y plan de pruebas.
2. Comprobar repositorio, rama actual y árbol limpio; actualizar dev con fast-forward desde origin.
3. Elaborar plan acotado al requisito y confirmar cambios de alcance.
4. Crear rama feature desde dev actualizado.
5. Implementar incrementos coherentes y pruebas aplicables.
6. Revisar cambios, ejecutar validaciones, corregir y repetir.
7. Actualizar matriz y documentación con resultados reales; no marcar estado completado sin evidencia.
8. Crear commits pequeños y trazables con cambios explícitamente seleccionados.
9. Publicar únicamente feature y preparar pull request hacia dev; verificar base y compare.
10. El responsable del repositorio revisa y autoriza el merge en GitHub. No integrar por cuenta propia.
11. Actualizar dev tras integración y crear siguiente rama desde ese estado. Conservar o retirar ramas ya integradas solo según la política aprobada.

## Conventional Commits

Formato de cabecera: `tipo(rf-XXX): descripción en inglés` o `tipo(rnf-XXX): descripción en inglés`, con ID numérico de tres dígitos y prefijo en minúsculas.

Tipos: feat, fix, refactor, perf, test, docs, style (formato), build, ci, chore. Cuerpo opcional para motivación, evidencias y RNF asociados. Ejemplos:

```text
feat(rf-002): implement polygon generation
fix(rf-002): correct triangle vertex calculation
test(rf-002): validate polygon generation
perf(rnf-003): reduce geometry memory allocation
docs(rnf-024): document architecture and requirements
```

Cada commit contiene un cambio coherente y una descripción significativa. No crear commits vacíos ni genéricos para simular actividad. No mezclar funciones de requisitos no relacionados.

## Pull Request

- Summary: alcance y objetivo.
- Requirements: ID del requisito y RNF aplicables.
- Changes: modificaciones y decisiones relevantes.
- Test results: comandos ejecutados, resultados y pruebas no ejecutadas con motivo.
- Performance and accessibility: verificaciones relevantes.
- Known limitations: restricciones y asuntos pendientes.
- Acceptance criteria: criterios comprobados y evidencia.

## Producción

Únicamente versiones aprobadas de dev se integran a main por PR. Mantener main sin despliegue hasta autorizar Pages. Preservar historial mediante merge commits. El despliegue futuro debe validar el build, publicar dist/ y documentar rollback; restaurar mediante un cambio trazable y probado, no mediante reescritura de la historia.

## Integración continua

El workflow `Continuous Integration` (`.github/workflows/ci.yml`) se ejecuta en pull requests y pushes dirigidos a `dev` o `main`. Usa Ubuntu 24.04 y Node.js 24.24.0, instala con `npm ci` y ejecuta typecheck, lint, formato, build, pruebas unitarias e integración, cobertura, pruebas E2E/accesibilidad con Chromium y auditorías de dependencias.

Las ejecuciones obsoletas de una misma rama o Pull Request se cancelan. Los informes de cobertura y Playwright se cargan como artefactos temporales con retención de siete días cuando existen. Ante un fallo, reproducir localmente el comando del paso, revisar el log y corregir la causa sin deshabilitar controles. La existencia del workflow no implica que el status check sea todavía obligatorio en las reglas de protección; esa activación requiere autorización y verificación posterior.

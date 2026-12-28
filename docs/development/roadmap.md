# Hoja de ruta

## Estado inicial

Repositorio independiente con README y .gitignore iniciales, main y dev sincronizadas y protegidas. Planificación de 36 RF y 33 RNF. Ninguna funcionalidad de la aplicación implementada. Antes de RF-001, preparar Node.js 24 LTS y versiones exactas compatibles. GitHub CLI es opcional para la gestión de pull requests. No publicar datos personales del entorno.

## Secuencia

La numeración de RF es identificador, no orden de ejecución. Cada ID aparece una vez en la lista. Los requisitos de calidad son transversales: seguridad, accesibilidad, compatibilidad y tolerancia a fallos se consideran desde el primer incremento.

| Fase | Orden de RF |
| --- | --- |
| 1. Base de la aplicación | RF-001, RF-005, RF-029, RF-022, RF-030 |
| 2. Infraestructura del motor | RF-020, RF-002, RF-007, RF-006, RF-017, RF-003, RF-031, RF-021, RF-032 |
| 3. Personajes y efectos | RF-008, RF-009, RF-010, RF-016, RF-011, RF-012, RF-013, RF-004, RF-014, RF-015 |
| 4. Experiencia y contenido | RF-018, RF-019, RF-023, RF-024, RF-025, RF-026, RF-027, RF-028 |
| 5. Personalización y robustez | RF-033, RF-034, RF-035, RF-036 |

## Hitos transversales

1. Documentación inicial: feature/rnf-024-documentacion-tecnica. Registrar catálogo, arquitectura, tecnología, estándares, pruebas, flujo Git y matriz; revisar por PR hacia dev. No instalar dependencias ni escribir código de aplicación en esta rama. RNF-024 se completará en fases sucesivas, incluyendo instalación y despliegue cuando existan.
2. RF-001: estructura base mínima React/TypeScript/Vite y configuraciones de calidad, sin crear todos los módulos de antemano. Probar instalación limpia y compilación.
3. Inmediatamente después de RF-001, preparar infraestructura de pruebas y CI en ramas específicas de RNF-026 y RNF-031. Incorporar controles obligatorios tras su ejecución correcta. Durante RF-001 también deben verificarse los controles disponibles de esa fase.
4. Validación tecnológica controlada durante RF-002 y RF-006: renderizado, figuras, composición, entrada mínima y animación, medir rendimiento y verificar el fallback. Los componentes que requieran RF posteriores se prueban con prototipos acotados o casos de prueba; no se declaran completados anticipadamente. Incorporar la prueba e interacción completa cuando se desarrollen sus RF.
5. Integrar funcionalidades progresivamente, incorporar pruebas de regresión por requisito y actualizar matriz. Probar audio tras RF-004, con autorización y fallback; revisar accesibilidad en cada fase.
6. Validación final de todos los RF/RNF en los dispositivos y navegadores acordados. Revisar dependencias, licencias, contenido autorizado y rendimiento.
7. Implementar RNF-032 en su rama controlada; configurar despliegue solo con autorización. PR de dev a main y publicar el nuevo sitio; no modificar el portafolio anterior sin aprobación.

Los requisitos pueden necesitar reordenarse si una dependencia real o una prueba lo exige. Registrar el cambio antes de comenzar el siguiente requisito en lugar de mezclar trabajos.

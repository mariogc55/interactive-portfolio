# Plan de pruebas y calidad

**Estado:** Planificado. No existen todavía resultados de ejecución, cobertura ni rendimiento.

## Niveles

| Nivel | Herramienta | Validación |
| --- | --- | --- |
| Unitario | Vitest | Geometría, matemática, eventos, física, comportamiento, preferencias |
| Componentes | React Testing Library + Vitest | Controles y componentes React |
| Integración | Vitest y navegador cuando sea necesario | Comunicación entre motor, escenas, renderer, audio y persistencia |
| E2E | Playwright | Navegación, puntero, toque, teclado, contenido, preferencias y estados alternativos |
| Accesibilidad | axe-core con Playwright + pruebas manuales | WCAG 2.2 AA como objetivo, teclado, lector de pantalla, contraste, movimiento reducido |
| Rendimiento | Lighthouse, DevTools y mediciones del motor | Carga, FPS, memoria, CPU/GPU e interacciones |
| Seguridad | npm audit, revisión de código, licencias y secretos | Vulnerabilidades, recursos externos y contenido |
| Regresión | Suites existentes + comprobación visual | Evitar pérdida de comportamientos aprobados |

Cada RF tiene una propuesta de prueba en la [matriz de trazabilidad](../requirements/traceability-matrix.md). Definir casos concretos, datos, resultados esperados y condiciones al implementar. No sustituir pruebas de browser/GPU/audio con mocks y afirmar que se probó la experiencia real.

## Comandos previstos

```text
npm run dev
npm run build
npm run preview
npm run lint
npm run format:check
npm run typecheck
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:coverage
npm run test:accessibility
```

Configurar scripts de manera incremental; no afirmar que funcionan antes de crearlos. Integración continua: instalación limpia con npm ci, análisis estático, tipado, pruebas aplicables, cobertura central y build. Configurar protección obligatoria después de comprobar los jobs y sus nombres.

## Dispositivos y navegadores

| Perfil | Resolución de referencia |
| --- | --- |
| Teléfono | 360 × 800 |
| Tablet | 768 × 1024 |
| Portátil | 1366 × 768 |
| Escritorio | 1920 × 1080 |
| Televisor 4K | 3840 × 2160 |

Probar orientación, densidad, foco, toque y teclado. Playwright: Chromium, Firefox y WebKit, más Chrome, Edge y Safari reales cuando estén disponibles. WebKit emulado no equivale a Safari o televisor real. Registrar versión de navegador, SO, CPU, GPU, RAM, DPR, nivel de calidad y red. Elegir dispositivos y condiciones de referencia antes de validar los objetivos cuantitativos; anotar cuando una prueba no tenga hardware disponible.

## Métricas de aceptación

| ID | Objetivo | Procedimiento |
| --- | --- | --- |
| RNF-001 | 60 FPS objetivo en referencia compatible; 30 FPS en modo reducido | Sesión representativa de 60 s, recoger distribución de tiempos de frame y FPS; no certificar por una captura aislada |
| RNF-002 | LCP ≤ 2,5 s | Medir bajo red y hardware documentados, varias repeticiones y carga fría |
| RNF-003 | Sin crecimiento sostenido | 15 min de interacción repetitiva, observar memoria y recursos tras liberar escenas |
| RNF-004 | Menor carga en reposo/oculto | Comparar actividad de CPU/GPU en escenarios activo, reposo y pestaña oculta |
| RNF-005 | INP de campo ≤ 200 ms | Usar mediciones de campo solo si existen datos suficientes y se aprueban; mientras tanto probar latencias locales, sin presentar resultados de laboratorio como INP de campo |
| RNF-006 | Transferencia inicial esencial ≤ 1 MB | Inspeccionar bytes transferidos, excluyendo música y recursos multimedia diferidos |
| RNF-007 | Estabilidad 30 min | Navegar e interactuar repetidamente sin excepción crítica ni bloqueo |
| RNF-014 | CLS ≤ 0,1 | Medir desplazamientos inesperados y comprobar visualmente layout |
| RNF-027 | Cobertura de líneas del 80 % en lógica central | Configurar alcance explícito; revisar casos y cobertura sin convertirla en única métrica |
| RNF-028 | Todos los controles obligatorios aprobados | Evidencia en PR y CI aplicable |

Otros casos transversales: fallar el renderer, audio o almacenamiento; verificar contenido/navegación, recuperación y valores predeterminados; desactivar animaciones y sonido; probar entrada alternativa y enlaces; revisar recursos y licencias; probar subruta de GitHub Pages, HTTPS y rollback autorizado.

## Definición de terminado

Un requisito se considera terminado cuando:

- Implementación del alcance y criterios de aceptación verificados.
- RNF aplicables verificados con evidencia; limitaciones registradas.
- Pruebas unitarias, integración, E2E u otras que correspondan aprobadas y sin regresiones identificadas.
- Análisis estático, formato, tipos y compilación aprobados cuando estén configurados.
- Documentación actualizada y commits trazables al requisito.
- Pull Request revisado y merge autorizado por el responsable.
- No existen errores críticos sin resolver para una versión publicable.

Registrar comando, fecha, configuración, resultado, evidencia y alcance de las comprobaciones. Una prueba que no se ejecutó se marca pendiente o no aplicable con motivo. Los requisitos transversales no se marcan todos cumplidos por una implementación parcial.

# Matriz de trazabilidad de requisitos

Esta matriz es un registro inicial de planificación: ningún RF está implementado o validado. Las asociaciones son principales, no exhaustivas. Los RNF transversales (por ejemplo RNF-016, RNF-023, RNF-026, RNF-028, RNF-029 y RNF-030) se aplican a cada cambio cuando corresponda, aunque no aparezcan en una fila. Actualizar con evidencias reales de archivos, pruebas, commits y PR al ejecutar el trabajo. No interpretar una prueba propuesta como ejecutada.

## Requisitos funcionales

| RF | Requisito | RNF principales | Prueba prevista | Estado | Evidencia / commit / PR |
| --- | --- | --- | --- | --- | --- |
| RF-001 | Estructura base del portafolio | RNF-020, RNF-023, RNF-024, RNF-025, RNF-026, RNF-028, RNF-029, RNF-030 | Compilar el esqueleto, verificar módulos y aislamiento de responsabilidades; prueba de arranque. | Pendiente | — |
| RF-002 | Motor geométrico | RNF-001, RNF-003, RNF-004, RNF-020, RNF-021, RNF-022, RNF-023, RNF-026, RNF-027 | Generar cada tipo, modificar propiedades, agrupar; pruebas unitarias de geometría y render en navegador. | En revisión | `src/core/geometry/`, `src/infrastructure/graphics/pixi/`, `tests/unit/geometry.test.ts`, PR RF-002 |
| RF-003 | Interacción con el cursor | RNF-001, RNF-005, RNF-007, RNF-012, RNF-013, RNF-023, RNF-026, RNF-027 | Simular movimiento, velocidad, proximidad, clic y salida; comprobar coordenadas y alternancia. | Pendiente | — |
| RF-004 | Sistema de audio | RNF-004, RNF-005, RNF-007, RNF-008, RNF-013, RNF-015, RNF-018, RNF-026, RNF-033 | Probar activación autorizada, pausa, loops, mute, volúmenes y fallos; verificar audio real y bloqueo de autoplay. | Pendiente | — |
| RF-005 | Sistema de identidad visual | RNF-013, RNF-014, RNF-015, RNF-020, RNF-021, RNF-023 | Comprobar tokens de fondo y color, consistencia de secciones, contraste y cambio centralizado. | Pendiente | — |
| RF-006 | Motor central de animaciones | RNF-001, RNF-003, RNF-004, RNF-005, RNF-007, RNF-015, RNF-020, RNF-021, RNF-023, RNF-026 | Probar interpolación, secuencias, pausa, reanudación, cancelación y concurrencia; medir fotogramas. | En revisión | `src/core/animation/`, `src/infrastructure/animation/gsap/`, `tests/unit/animation.test.ts`, PR RF-006 |
| RF-007 | Gestión reutilizable de assets | RNF-003, RNF-004, RNF-006, RNF-007, RNF-009, RNF-020, RNF-021, RNF-022, RNF-026, RNF-033 | Reutilizar un recurso en escenas distintas y comprobar referencias, ciclo de vida y liberación. | En revisión | `src/core/resources/`, `tests/unit/resource-registry.test.ts`, PR RF-007 |
| RF-008 | Generación procedural de objetos | RNF-001, RNF-003, RNF-004, RNF-006, RNF-020, RNF-021, RNF-022, RNF-026, RNF-027 | Generar composiciones a partir de parámetros válidos; verificar distribución, orientación y límites. | Pendiente | — |
| RF-009 | Sistema de partículas | RNF-001, RNF-003, RNF-004, RNF-005, RNF-007, RNF-015, RNF-021, RNF-026 | Dispersar, concentrar y reciclar partículas; probar tiempo de vida y límites de memoria y actividad. | Pendiente | — |
| RF-010 | Transformación de figuras | RNF-001, RNF-003, RNF-005, RNF-007, RNF-015, RNF-020, RNF-021, RNF-026 | Verificar unión, división, transformación y reconstrucción con transiciones y cancelación. | Pendiente | — |
| RF-011 | Constructor de personajes geométricos | RNF-001, RNF-003, RNF-020, RNF-021, RNF-022, RNF-023, RNF-026, RNF-027 | Construir al menos dos personajes a partir de componentes compartidos; comprobar jerarquía y transformación. | Pendiente | — |
| RF-012 | Sistema de comportamiento de personajes | RNF-001, RNF-005, RNF-007, RNF-020, RNF-021, RNF-022, RNF-026, RNF-027 | Verificar transiciones de estado, reposo, movimiento, interacción y recuperación. | Pendiente | — |
| RF-013 | Seguimiento visual del visitante | RNF-001, RNF-005, RNF-007, RNF-012, RNF-013, RNF-015, RNF-026 | Comprobar seguimiento y límites del cursor; retorno al reposo y respuesta táctil. | Pendiente | — |
| RF-014 | Reacciones de personajes ante interacciones | RNF-001, RNF-005, RNF-007, RNF-008, RNF-013, RNF-015, RNF-026 | Probar clics, toques, proximidad, reacciones y repetición rápida con y sin audio. | Pendiente | — |
| RF-015 | Movimiento autónomo y comportamiento ambiental | RNF-001, RNF-003, RNF-004, RNF-007, RNF-015, RNF-026 | Comprobar movimiento autónomo, límites, inactividad y pausa; medir coste. | Pendiente | — |
| RF-016 | Física y colisiones básicas | RNF-001, RNF-003, RNF-004, RNF-007, RNF-020, RNF-023, RNF-026, RNF-027 | Validar colisión, fuerza, rebote, aceleración, límites y exclusión de objetos. | Pendiente | — |
| RF-017 | Sistema de gestión de escenas | RNF-001, RNF-003, RNF-004, RNF-007, RNF-008, RNF-009, RNF-020, RNF-022, RNF-026 | Activar, pausar, reactivar y liberar escenas repetidamente; comprobar estado y memoria. | En revisión | `src/core/scenes/scene-manager.ts`, `src/components/graphics/GeometricScene.tsx`, `tests/unit/scene-manager.test.ts`, `tests/integration/geometric-scene.test.tsx`, PR RF-017 |
| RF-018 | Transiciones entre escenas y secciones | RNF-001, RNF-005, RNF-007, RNF-013, RNF-014, RNF-015, RNF-026, RNF-028 | Navegar rápidamente entre secciones, cancelar transición obsoleta, comprobar movimiento reducido. | Pendiente | — |
| RF-019 | Interacciones mediante desplazamiento | RNF-001, RNF-004, RNF-005, RNF-013, RNF-014, RNF-015, RNF-026 | Desplazar, observar visibilidad y cambios de figuras; comprobar ausencia de bloqueo. | Pendiente | — |
| RF-020 | Sistema de eventos centralizado | RNF-003, RNF-005, RNF-007, RNF-020, RNF-021, RNF-023, RNF-026, RNF-027 | Publicar y recibir eventos, gestionar suscripción y baja sin fugas ni acoplamiento. | En revisión | `src/core/events/event-bus.ts`, `tests/unit/event-bus.test.ts`, `tests/integration/event-lifecycle.test.tsx`, PR RF-020 |
| RF-021 | Detección de inactividad y visibilidad | RNF-001, RNF-003, RNF-004, RNF-007, RNF-008, RNF-009, RNF-015, RNF-026 | Simular ocultación, retorno e inactividad; comprobar pausa y reanudación gráfica/sonora. | Pendiente | — |
| RF-022 | Sistema de navegación | RNF-002, RNF-005, RNF-010, RNF-011, RNF-012, RNF-013, RNF-014, RNF-026 | Probar navegación, anclajes directos, foco y sección activa, aún con gráficos inactivos. | En revisión | `src/content/navigation.ts`, `src/components/navigation/Navigation.tsx`, `tests/e2e/navigation.spec.ts`, PR RF-022 |
| RF-023 | Pantalla de inicio y bienvenida | RNF-001, RNF-002, RNF-005, RNF-010, RNF-013, RNF-014, RNF-015, RNF-026 | Verificar identidad, bienvenida, omisión inmediata y acceso sin recursos secundarios. | Pendiente | — |
| RF-024 | Sección de perfil profesional | RNF-002, RNF-010, RNF-013, RNF-018, RNF-020, RNF-022, RNF-026 | Verificar contenido autorizado, edición de datos y consulta sin animación. | Pendiente | — |
| RF-025 | Sección de habilidades y tecnologías | RNF-002, RNF-010, RNF-013, RNF-018, RNF-020, RNF-021, RNF-022, RNF-026 | Verificar categorías, interacción y alternativas accesibles con datos autorizados. | Pendiente | — |
| RF-026 | Sección de proyectos | RNF-002, RNF-006, RNF-010, RNF-013, RNF-018, RNF-019, RNF-020, RNF-021, RNF-022, RNF-026, RNF-033 | Probar filtros, detalle, enlaces y ausencia de imágenes opcionales. | Pendiente | — |
| RF-027 | Sección de formación, certificaciones y experiencia | RNF-002, RNF-010, RNF-013, RNF-018, RNF-019, RNF-020, RNF-022, RNF-026 | Probar cronología, alta de registros, enlaces y ausencia de evidencias opcionales. | Pendiente | — |
| RF-028 | Sección de contacto | RNF-010, RNF-013, RNF-016, RNF-018, RNF-019, RNF-026, RNF-033 | Verificar enlaces, copia, correo y CV solo si está autorizado; sin autenticación. | Pendiente | — |
| RF-029 | Gestión centralizada del contenido | RNF-010, RNF-016, RNF-018, RNF-020, RNF-021, RNF-022, RNF-023, RNF-026, RNF-027 | Actualizar y validar datos, omitir campos opcionales y evitar acoplamiento visual. | En revisión | `src/content/models.ts`, `src/content/site.ts`, `tests/unit/site.test.ts`, commit `cc19ac6`/`309bbff`, PR #6 |
| RF-030 | Sistema responsive | RNF-001, RNF-002, RNF-005, RNF-011, RNF-012, RNF-013, RNF-014, RNF-026 | Probar tamaños y orientación de referencia; detectar overflow, legibilidad y cambios geométricos. | En revisión | `src/styles/tokens.css`, `src/app/App.module.css`, `src/components/navigation/Navigation.module.css`, `tests/e2e/responsive.spec.ts`, PR RF-030 |
| RF-031 | Sistema de interacción multidispositivo | RNF-005, RNF-010, RNF-011, RNF-012, RNF-013, RNF-015, RNF-026 | Probar mouse, touch, teclado, foco y mando compatible si está disponible; alternativas de interacción. | Pendiente | — |
| RF-032 | Adaptación de calidad gráfica | RNF-001, RNF-003, RNF-004, RNF-005, RNF-008, RNF-011, RNF-012, RNF-013, RNF-015, RNF-026 | Cambiar calidad automática/manual y forzar ausencia de renderer avanzado; mantener contenido. | Pendiente | — |
| RF-033 | Accesibilidad e interacción alternativa | RNF-005, RNF-010, RNF-011, RNF-012, RNF-013, RNF-014, RNF-015, RNF-026, RNF-028 | Auditar axe, revisar teclado, foco, lector de pantalla, reducción de movimiento y contraste. | Pendiente | — |
| RF-034 | Panel de configuración del visitante | RNF-005, RNF-008, RNF-013, RNF-015, RNF-018, RNF-026 | Probar controles de gráficos y audio, cambios y restauración de predeterminados. | Pendiente | — |
| RF-035 | Persistencia de preferencias | RNF-007, RNF-008, RNF-009, RNF-016, RNF-018, RNF-026, RNF-027 | Validar almacenamiento y recuperación, valores corruptos y almacenamiento indisponible. | Pendiente | — |
| RF-036 | Gestión de errores y funcionamiento alternativo | RNF-007, RNF-008, RNF-009, RNF-010, RNF-011, RNF-013, RNF-016, RNF-026, RNF-028 | Simular fallos de renderer, audio, recursos y ruta inexistente; verificar fallback y recuperación. | Pendiente | — |

## Requisitos no funcionales

| RNF | Requisito | Verificación prevista | Estado | Evidencia / commit / PR |
| --- | --- | --- | --- | --- |
| RNF-001 | Fluidez de animaciones | Perfil gráfico y sesión de 60 s; distribución de FPS y frame times. | Pendiente | — |
| RNF-002 | Tiempo de carga | Medición LCP con condiciones de red, hardware y caché documentadas. | Pendiente | — |
| RNF-003 | Consumo de memoria | Sesión de 15 min y liberación de recursos; observar memoria y referencias. | Pendiente | — |
| RNF-004 | Consumo de CPU y GPU | Comparar trabajo en estados activo, reposo y oculto. | Pendiente | — |
| RNF-005 | Capacidad de respuesta | Latencias locales; INP de campo solo si hay datos suficientes autorizados. | Pendiente | — |
| RNF-006 | Optimización de recursos transferidos | Medir bytes transferidos inicialmente conforme al presupuesto. | Pendiente | — |
| RNF-007 | Estabilidad de ejecución | Navegación y uso continuado de 30 min. | Pendiente | — |
| RNF-008 | Tolerancia a fallos | Simular fallos secundarios y comprobar contenido independiente. | Pendiente | — |
| RNF-009 | Recuperabilidad | Probar recuperación de escenas/preferencias y plan de rollback. | Pendiente | — |
| RNF-010 | Disponibilidad del contenido | Probar contenido sin servicios externos adicionales. | Pendiente | — |
| RNF-011 | Compatibilidad entre navegadores | Suite E2E en navegadores de referencia y comprobaciones reales. | Pendiente | — |
| RNF-012 | Compatibilidad multidispositivo | Pruebas de resoluciones, orientación y modos de entrada. | Pendiente | — |
| RNF-013 | Accesibilidad web | axe + evaluación manual de teclado, foco, contraste y lectores. | Pendiente | — |
| RNF-014 | Estabilidad visual | Medir CLS y comprobar ausencia de solapamientos. | Pendiente | — |
| RNF-015 | Seguridad y comodidad audiovisual | Verificar reducción de movimiento, audio desactivado y ausencia de destellos peligrosos. | Pendiente | — |
| RNF-016 | Seguridad del código fuente | Revisión de seguridad, secretos y entradas; resolver críticos/altos. | Pendiente | — |
| RNF-017 | Seguridad de dependencias | Revisar lockfile, auditoría y vulnerabilidades. | Pendiente | — |
| RNF-018 | Privacidad | Inspeccionar datos almacenados y comunicaciones; validar autorización. | Pendiente | — |
| RNF-019 | Seguridad de comunicaciones | Verificar HTTPS, recursos y enlaces seguros en producción. | Pendiente | — |
| RNF-020 | Modularidad | Revisar dependencias de módulos y modificar sin acoplamiento innecesario. | Pendiente | — |
| RNF-021 | Reutilización | Probar reutilización y evitar duplicación. | Pendiente | — |
| RNF-022 | Escalabilidad | Agregar nuevo personaje/escena sin reconstruir motores. | Pendiente | — |
| RNF-023 | Calidad y legibilidad del código | Lint, formato, tipos y build. | Pendiente | — |
| RNF-024 | Documentación técnica | Revisión de docs y reproducción de instalación/ejecución al estar disponibles. | Pendiente | — |
| RNF-025 | Portabilidad | Clonar limpio, instalar, probar y compilar reproduciblemente. | Pendiente | — |
| RNF-026 | Testabilidad | Revisar casos y evidencia por RF. | Pendiente | — |
| RNF-027 | Cobertura de pruebas | Medir cobertura de líneas de lógica central con alcance definido. | Pendiente | — |
| RNF-028 | Prevención de regresiones | Ejecutar suites obligatorias y pruebas de regresión. | Pendiente | — |
| RNF-029 | Trazabilidad | Revisar asociación de IDs, ramas, commits, PR y pruebas. | Pendiente | — |
| RNF-030 | Integridad del control de versiones | Revisar protección, historial y PR; no probar con cambios destructivos. | En curso (protección inicial configurada; validación pendiente) | — |
| RNF-031 | Integración continua | Ejecutar jobs CI de instalación, lint, tipos, pruebas y build. | Pendiente | — |
| RNF-032 | Despliegue continuo controlado | Validar workflow, subruta, HTTPS y rollback; publicación solo autorizada. | Pendiente | — |
| RNF-033 | Licenciamiento de recursos | Verificar inventario de licencias, permisos de assets y avisos. | Pendiente | — |

## Actualización durante el desarrollo

Registrar referencia a archivo/caso de prueba, fecha, entorno, resultado, commit y PR. Los estados permitidos son Pendiente, En curso, En revisión, Integrado y Validado. Un requisito integrado no equivale a validado si aún faltan pruebas. Mantener limitaciones y criterios no verificados explícitos. No registrar resultados supuestos.

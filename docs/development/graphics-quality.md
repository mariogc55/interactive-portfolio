# Calidad gráfica adaptable RF-032

## Perfiles

`GraphicsQualityManager` define tres perfiles ordenados de menor a mayor calidad:

| Perfil    | DPR máximo |
| --------- | ---------: |
| `reduced` |        1.0 |
| `medium`  |        1.5 |
| `high`    |        2.0 |

La selección inicial considera DPR real y capacidades disponibles (`deviceMemory` y `hardwareConcurrency`) sin usar user agent ni tamaño de pantalla como clasificación. Los valores son provisionales y quedan configurables porque RF-032 no fija todavía una matriz física de dispositivos.

## Adaptación dinámica

El manager recibe tiempos entre frames solo cuando la escena está disponible y la página visible. Mantiene una ventana de 30 muestras, degrada cuando el promedio alcanza 34 ms y recupera cuando baja a 15 ms. Un cooldown de 3000 ms evita oscilaciones; los cambios limpian la ventana para evitar decisiones basadas en muestras anteriores.

No se toman muestras durante visibilidad oculta, escena inactiva o pausas de ciclo de vida. La calidad no cambia dimensiones lógicas, CSS, posiciones ni proporciones del emblema.

## Integración

`GeometricScene` conecta `GraphicsQualityManager` con `PixiGraphicsRenderer.setResolution()`. El renderer aplica el DPR efectivo mediante la resolución de PixiJS y conserva el tamaño lógico del canvas. GSAP, cursor, ActivityVisibilityManager y SceneManager mantienen sus propietarios de ciclo de vida; no se crean tickers ni timelines adicionales.

El perfil se publica mediante `graphics-quality.changed`. La reducción no desmonta recursos ni reinicia la animación; solo modifica la resolución interna del renderer. La advertencia de Vite sobre chunks superiores a 500 kB se conserva y la división de código queda pendiente.

## Limitaciones

- Las mediciones locales y Chromium emulado no certifican dispositivos físicos.
- No se implementa todavía selección manual, panel de configuración, calidad de audio, partículas ni generación procedural.
- No se declara un FPS universal ni una mejora de consumo energético sin perfil de hardware aprobado.

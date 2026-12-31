# Actividad y visibilidad RF-021

## Umbral y estados

RF-021 usa un umbral provisional configurable de **30 segundos** porque la especificación oficial no fija una duración numérica. El valor se exporta como `DEFAULT_INACTIVITY_TIMEOUT_MS` y se puede reemplazar en pruebas o futuras configuraciones.

`ActivityVisibilityManager` mantiene estados independientes:

- `activity`: `active` o `inactive` según la última actividad legítima.
- `visibility`: `visible` o `hidden` mediante Page Visibility API.
- `focus`: `focused` o `blurred` mediante eventos de ventana.
- `sceneAvailable`: la escena puede recibir actualizaciones.
- `manualPaused`: pausa voluntaria del visitante.
- `reducedMotion`: preferencia de movimiento reducido.
- `destroyed`: ciclo de vida finalizado.
- `decorativeAnimationAllowed`: decisión derivada de visibilidad, foco, escena, pausa manual y movimiento reducido.

La inactividad no detiene por sí sola la rotación aprobada del emblema. La aplicación conserva la animación continua durante reposo; la visibilidad oculta, el foco perdido, la pausa manual, `prefers-reduced-motion` o una escena no disponible sí impiden la animación decorativa.

## Contratos y eventos

El núcleo está en `src/core/activity/activity-visibility-manager.ts` y publica mediante `EventBus`:

- `activity.state-changed`
- `activity.detected`
- `visibility.changed`
- `focus.changed`

`BrowserActivityController` adapta el navegador sin mezclar DOM con el modelo. Suscribe actividad de Pointer Events existente, teclado y scroll; escucha `visibilitychange`, `focus` y `blur`; y elimina todos los listeners al detenerse.

## Transiciones y prioridades

1. La actividad actualiza `lastActivityAt`, cancela el temporizador anterior y vuelve a `active`.
2. El temporizador marca `inactive` al superar el umbral; no modifica la rotación continua por sí solo.
3. `visibilitychange` a `hidden` cancela el temporizador y desautoriza la animación decorativa.
4. Al volver a `visible`, se reprograma el umbral restante sin procesar tiempo acumulado de golpe.
5. `blur` y `focus` modifican el estado de foco, pero no se confunden con visibilidad.
6. `manualPaused` tiene prioridad sobre cualquier reanudación automática.
7. `reducedMotion` tiene prioridad sobre la animación decorativa.
8. Una escena destruida no recibe actualizaciones ni reanudaciones.

## Rendimiento y accesibilidad

No hay polling permanente ni ticker adicional. El único temporizador activo corresponde al umbral de inactividad y se cancela al ocultar, reprogramar o destruir. La navegación, el teclado, el foco y el contenido HTML permanecen disponibles; la interacción gráfica es decorativa. RF-019 reutiliza este estado para pausar y restablecer las variables de scroll; no se añaden audio, inactividad persistida, calidad adaptable ni panel de configuración.

# Interacción con el cursor RF-003

## Alcance

RF-003 incorpora interacción mediante cursor de escritorio sin sustituir el cursor nativo, bloquear controles HTML ni adelantar la interacción táctil completa de RF-031. El núcleo no depende de React, PixiJS ni GSAP; recibe muestras de entrada, convierte coordenadas y publica estados tipados.

## Contratos públicos

Los contratos están en `src/core/interaction/cursor-types.ts` y `src/core/interaction/cursor-interaction-model.ts`:

- `CursorCoordinates`: posición de cliente, posición local al contenedor y coordenadas normalizadas.
- `CursorInteractionState`: disponibilidad, actividad, entrada al área, velocidad, dirección, rapidez, botones y muestra temporal.
- `CursorSample`: muestra independiente de DOM con límites explícitos del contenedor.
- `calculateCursorProximity`: distancia, distancia normalizada y pertenencia a un radio para respuestas independientes de objetos.
- `CursorInteractionModel`: procesa `enter`, `move`, `click`, `leave`, `cancel` y `reset` sin estado React por movimiento.

El mapa de eventos agrega al `EventBus`:

- `cursor.enter`
- `cursor.move`
- `cursor.click`
- `cursor.leave`
- `cursor.cancel`
- `cursor.reset`

Los eventos entregan una instantánea inmutable del estado. `leave`, `cancel` y `reset` eliminan coordenadas, velocidad y dirección para recuperar el estado de referencia.

## Sistema de coordenadas

El adaptador recibe `clientX/clientY` y los límites actuales de `getBoundingClientRect()`:

```text
localX = clientX - rect.left
localY = clientY - rect.top
normalizedX = localX / width  * 2 - 1
normalizedY = localY / height * 2 - 1
```

El eje normalizado tiene el centro en `(0, 0)`, el borde izquierdo/superior en `(-1, -1)` y el derecho/inferior en `(1, 1)`. El ancho y alto se protegen contra cero. Las coordenadas de cliente permanecen disponibles para integrar futuras áreas o cámaras sin confundir espacios.

## Adaptador DOM y rendimiento

`CursorInteractionController` usa Pointer Events y acepta únicamente `pointerType === 'mouse'` o el valor vacío de navegadores compatibles. Los eventos táctiles no se convierten en interacción de cursor; RF-031 definirá esa política.

Los movimientos se agrupan por `requestAnimationFrame`: se conserva solo la última muestra pendiente y no se actualiza React ni se crea una timeline por evento. La velocidad se calcula en píxeles por segundo y la dirección se normaliza. `pointerleave`, `pointercancel`, `blur` y `stop` cancelan la actualización pendiente y restablecen el estado.

## Integración visual

La escena `home` crea el controlador únicamente mientras la escena está activa. La composición geométrica conserva el recurso registrado y sus proporciones. La respuesta escribe solo `x/y` de cuadrado, triángulo y centro, con amplitudes limitadas, mientras la animación GSAP continua conserva el control de rotación y escala. Cada respuesta del cursor llama a `renderFrame`, por lo que no depende de que GSAP esté produciendo `onUpdate`.

Al salir del área, los tres objetivos vuelven a `(0, 0)`. Al cambiar de escena, `SceneManager` dispone el controlador antes de liberar PixiJS y el registro gráfico. Las APIs internas de pausa/reanudación se conservan para visibilidad, foco, ciclo de vida y futuras preferencias; no existe un control visible en la cabecera. La interacción decorativa queda deshabilitada con `prefers-reduced-motion: reduce`; el contenido HTML, el teclado, los enlaces y el fallback gráfico siguen disponibles.

La evaluación específica de WCAG 2.2.2 y el mecanismo de configuración accesible corresponden a RF-033/RF-034 y quedan pendientes.

## Ciclo de vida, accesibilidad y extensiones

- `start` y `stop` son idempotentes.
- Todos los listeners se eliminan al disponer la escena.
- No se retienen referencias a recursos después de destruir la escena.
- El efecto es decorativo y no captura clics, selección ni desplazamiento.
- La aplicación funciona si no existe cursor o si el renderer gráfico falla.
- No se implementan scroll, touch avanzado, personajes, partículas, física, audio, inactividad ni visibilidad.
- Futuras extensiones pueden añadir perfiles de interacción, áreas por objeto o política táctil sobre el mismo modelo sin acoplarlo a React.

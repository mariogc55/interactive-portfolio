# Interacción multidispositivo RF-031

## Alcance y arquitectura

RF-031 extiende el modelo de interacción de RF-003 sin crear un segundo motor. `CursorInteractionModel` conserva el contrato de coordenadas, estados y eventos; `CursorInteractionController` procesa Pointer Events para mouse/trackpad, touch y lápiz. React, PixiJS y GSAP no participan en el procesamiento de alta frecuencia.

Las capacidades expuestas por `InputCapabilities` se basan en Pointer Events, `navigator.maxTouchPoints`, media queries de capacidades (`any-hover`/`any-pointer`) y teclado disponible. El método activo se toma de `event.pointerType`, nunca del tamaño de pantalla, resolución o user agent.

## Métodos y eventos

- `mouse`: hover, movimiento, clic y liberación.
- `touch`: `pointerdown`, `pointermove`, `pointerup` y `pointercancel`.
- `pen`: hover y contacto mediante Pointer Events.
- `keyboard`: navegación HTML nativa y foco visible; no se añade un control visual de animación a la cabecera en RF-021.

Los eventos `cursor.enter`, `cursor.move`, `cursor.click`, `cursor.leave`, `cursor.cancel`, `cursor.reset` y `cursor.contact-ended` llevan el estado con `pointerType`, `pointerId`, contacto, coordenadas locales/normalizadas, velocidad y dirección.

## Política de contactos simultáneos

La política es determinista: el primer contacto activo gana. Mientras un `pointerId` táctil o de lápiz está activo, los demás punteros se ignoran. Tras `pointerup` o `pointercancel`, se liberan referencias y el siguiente contacto puede convertirse en activo. Un hover de mouse/lápiz no bloquea un contacto táctil posterior porque no cuenta como contacto activo.

Para touch, `pointerup` devuelve la escena al estado de referencia; para mouse y lápiz conserva el hover sin contacto. `blur`, desmontaje y cambio de escena cancelan el contacto y limpian listeners.

## Integración visual, rendimiento y accesibilidad

El emblema de `home` continúa usando el recurso gráfico y proxies PixiJS existentes. La posición derivada del puntero escribe únicamente `x/y`; la rotación y la escala permanecen bajo sus propietarios actuales. El render se agrupa con `requestAnimationFrame`, no se crean timelines por evento y no se bloquean scroll, zoom, selección, enlaces o controles HTML (`touch-action` no se fuerza a `none`).

`prefers-reduced-motion` mantiene la composición estática y deshabilita el efecto decorativo. La navegación y el control de animación siguen disponibles por teclado. La interacción gráfica no es necesaria para acceder al contenido.

## Limitaciones

- La cobertura de lápiz y touch se valida mediante eventos y emulación Chromium; no certifica todos los dispositivos físicos.
- No se implementan todavía personajes, partículas, física, audio, inactividad completa, calidad gráfica adaptable ni panel de configuración.
- Los botones direccionales de mandos no tienen un contrato gráfico específico; las funcionalidades esenciales ya cuentan con navegación HTML y teclado.

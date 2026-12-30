# Sistema de seguimiento de personajes RF-013

RF-013 añade `CharacterTrackingMachine`, un núcleo agnóstico que orienta o desplaza partes de un
`CharacterInstance` hacia un objetivo disponible. No depende de React, DOM, PixiJS ni GSAP, y no
crea tickers, canvas ni ciclos de actualización propios.

## Arquitectura y API

- `tracking-types.ts` define puntos, objetivos, bindings, opciones y snapshots.
- `character-tracking.ts` implementa la máquina por instancia.
- Un objetivo implementa únicamente `getPosition(): TrackingPoint | undefined`; un adaptador de
  cursor, touch o evento puede suministrar esa posición sin importar esos sistemas desde el núcleo.
- Un binding `rotation` orienta ojos, sensores o cabeza alrededor de la rotación base.
- Un binding `position` desplaza cabeza o cuerpo alrededor de la transformación base con límites por
  eje.

```ts
const tracker = new CharacterTrackingMachine(character, {
  origin: () => character.getPartSnapshot('body').transform,
  target: { getPosition: () => cursorPosition },
  bindings: [{ partId: 'eye', kind: 'rotation', maxRotation: 0.7 }],
  smoothingMs: 120,
  maxSpeed: 1000,
  approachDistance: 12,
  deadZone: 4,
});

tracker.update(deltaMs);
```

`acquireTarget()` y `releaseTarget()` gestionan la adquisición y liberación. Un objetivo sin posición
se considera no disponible y el tracker vuelve progresivamente a la transformación base. El callback
`onTargetAvailabilityChange` puede publicar un evento o enviar una transición a RF-012, sin duplicar
la máquina de estados.

## Movimiento y estabilidad

La interpolación usa `1 - exp(-deltaMs / smoothingMs)`, por lo que no depende de una frecuencia fija.
El desplazamiento se limita por `maxSpeed` y la rotación por `maxRotationSpeed`. `deadZone` evita
oscilaciones pequeñas; `approachDistance` define la zona de aproximación en la que el objetivo se
considera alcanzado. Los límites de rotación y desplazamiento se aplican antes de modificar el
personaje. Los deltas grandes se acotan a `maxDeltaMs` para evitar saltos y acumulaciones temporales.

## Ciclo de vida e integración

`pause()` y `resume()` conservan el estado sin aplicar cambios; `cancel()` libera el objetivo y deja
la máquina pausada; `destroy()` libera la referencia al objetivo y es idempotente. Las instancias no
comparten bindings ni estado mutable.

El host del ciclo gráfico llama `update(deltaMs)` junto con el ciclo existente. RF-003/RF-031 pueden
adaptar posición de mouse, touch o lápiz; RF-020 puede transportar eventos discretos; RF-021 y RF-017
controlan cuándo se pausa la escena; RF-032 puede ajustar la configuración del host. RF-016 conserva
la propiedad de la posición física y RF-006 la de timelines: el integrador debe evitar que dos
sistemas escriban la misma propiedad durante la misma fase. El tracker solo escribe las partes que
declara en sus bindings.

No se implementan IA, autonomía avanzada, audio, reacciones, seguimiento permanente en Inicio ni
controles visibles. La fixture PixiJS aislada demuestra el comportamiento con un personaje y conserva
el segundo personaje independiente.

## Pruebas y rendimiento

- `tests/unit/character-tracking.test.ts` cubre adquisición, pérdida, seguimiento progresivo,
  límites, dead zone, aproximación, distintos deltas, pausa, cancelación, destrucción, objetivos
  inválidos, aislamiento e integración con RF-012.
- `tests/fixtures/character-renderer.spec.ts` verifica seguimiento y limpieza con PixiJS real.
- `tests/performance/character-performance.test.ts` mantiene tracking activo junto a comportamiento
  durante al menos 60 s con 1, 4, 16 y 32 personajes. `trackingUpdates` cuenta actualizaciones de
  seguimiento; `callbacks` son invocaciones temporizadas; `renderedFrames` son unidades lógicas y
  `updateMs` es CPU acumulada. Ninguna métrica representa frames GPU.

La cobertura del núcleo debe permanecer por encima del 80%; los benchmarks usan el perfil Vitest
independiente para no interferir con los ciclos de vida jsdom de la suite general.


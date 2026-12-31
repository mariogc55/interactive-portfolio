# Sistema de comportamiento de personajes RF-012

RF-012 añade un núcleo opt-in para convertir cada `CharacterInstance` de RF-011 en una entidad
dinámica sin acoplar el comportamiento a React, DOM, PixiJS o GSAP. La integración existente sigue
siendo la propietaria del ciclo de actualización y del renderizado.

## Arquitectura

- `behavior-types.ts` define estados, acciones, transiciones, contexto y snapshots.
- `character-behavior.ts` implementa `CharacterBehaviorMachine`, una máquina independiente por personaje.
- La máquina recibe el `CharacterInstance` construido por `CharacterBuilder`; las acciones son la única extensión autorizada para modificar sus partes durante un estado.
- `update(deltaMs)` es una llamada explícita del ciclo propietario. No crea ticker, canvas, `requestAnimationFrame` ni un ciclo paralelo.

## Estados, acciones y transiciones

Un estado puede tener acciones `onEnter`, `onUpdate` y `onExit`. Las acciones reciben el personaje,
el estado actual, el tiempo transcurrido, el delta y el payload del evento. Las transiciones pueden
activarse por un evento (`send`) o por `afterMs`; las transiciones por evento admiten `guard` y
`priority` para resolver ambigüedades de forma determinista. Un estado puede representar `idle`,
`moving` o `interaction` sin imponer decisiones autónomas ni inteligencia artificial.

Las definiciones se validan antes de iniciar: estados y acciones tienen identificadores únicos, la
entrada existe, los destinos son válidos y tiempos/prioridades son finitos. Los eventos desconocidos
devuelven `false`; no provocan transiciones implícitas.

## Ciclo de vida y control temporal

`pause()` conserva estado y tiempo sin ejecutar acciones; `resume()` continúa; `cancel()` sale del
estado actual y deja la máquina pausada; `reset()` vuelve al estado inicial; `destroy()` ejecuta las
salidas una sola vez y libera la máquina de forma idempotente. Cada máquina posee su propio estado y
no comparte mutaciones con otros personajes.

La política de propiedad es explícita: comportamiento puede modificar transformaciones mediante la
API de `CharacterInstance`; animación, física y renderizado conservan sus contratos y no deben
escribir la misma propiedad durante la misma fase sin coordinación del integrador.

## Integración y limitaciones

RF-012 no altera la escena Inicio ni agrega personajes permanentes. La fixture
`tests/fixtures/character-fixture.html` construye dos personajes con PixiJS real, activa la máquina
solo en el primero y verifica que el segundo conserva su transformación. El host que posee el ciclo
debe dejar de llamar `update` cuando la política de escena/visibilidad o `prefers-reduced-motion`
indique una pausa; el núcleo no crea una política paralela.

RF-012 no implementa IA, planificación autónoma, seguimiento del visitante, audio, física ni
scheduler propio. El llamador suministra el delta, conecta eventos y coordina la propiedad de
transformaciones. RF-015 añade la autonomía en un controlador separado sobre esta máquina, sin
cambiar el alcance ni las garantías de RF-012.

## Pruebas y medición

- `tests/unit/character-behavior.test.ts` cubre estados, eventos, guards, prioridad, tiempos, pausa,
  cancelación, aislamiento y destrucción.
- `tests/integration/pixi-renderer.test.ts` cubre compatibilidad con el renderer existente.
- `tests/fixtures/character-renderer.spec.ts` cubre PixiJS real y el aislamiento entre instancias.
- `tests/performance/character-performance.test.ts` mantiene el sistema activo durante al menos 60 s
  con 1, 4, 16 y 32 personajes. `behaviorUpdates` cuenta actualizaciones, `callbacks` son
  invocaciones temporizadas, `renderedFrames` son unidades de render lógico y `updateMs` es CPU
  acumulada de actualización. No son frames GPU.

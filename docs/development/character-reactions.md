# Sistema de reacciones de personajes RF-014

RF-014 añade `CharacterReactionController`, una capa modular construida sobre
`CharacterBehaviorMachine`. Coordina reacciones configurables sin duplicar la máquina de estados,
el constructor de personajes ni el seguimiento visual.

## Arquitectura

- `reaction-types.ts` define las reacciones `surprise`, `evasion`, `salute` y `curiosity`, duración,
  prioridad, cooldown y callbacks.
- `character-reactions.ts` construye estados de reacción sobre RF-012, controla prioridad,
  interrupción, cooldown, cancelación y liberación.
- `InteractiveCharacter.tsx` integra RF-011, RF-012, RF-013, PixiJS y reacciones en la sección Perfil.

Cada reacción tiene `onEnter`, `onUpdate` y `onExit`. Una reacción activa solo puede ser interrumpida
por otra de prioridad superior. El cooldown impide activaciones repetitivas y `cancel()` vuelve al
estado idle sin dejar transformaciones persistentes.

## Integración real

Perfil contiene un personaje geométrico original opt-in dentro de un renderer PixiJS existente. El
personaje tiene cuerpo, cabeza, ojo y brazo. Pointer move alimenta el objetivo del tracker; pointer
down dispara saludo para mouse o curiosidad para touch; Enter/Espacio dispara curiosidad. La
interacción usa el elemento del personaje y libera listeners, RAF, tracker, reactions, personaje y
renderer al desmontar.

El audio RF-004 permanece controlado por el botón global y no se reproduce automáticamente por el
personaje. Inicio y su emblema no fueron modificados. RF-015 no se implementa: el personaje solo
reacciona a actividad explícita del visitante.

## Accesibilidad y ciclo de vida

El personaje tiene nombre accesible, `role="img"`, foco por teclado y respuesta Enter/Espacio.
Respeta `prefers-reduced-motion` evitando el ciclo animado de seguimiento/reacción cuando el visitante
solicita movimiento reducido. El renderer se destruye de forma idempotente y no se añaden rutas ni
controles globales.

## Pruebas

- `tests/unit/character-reactions.test.ts`: cooldown, duración, prioridad, interrupción, aislamiento,
  cancelación y destrucción.
- `tests/e2e/character-reactions.spec.ts`: integración del personaje real en Perfil mediante
  Chromium, pointer y teclado.
- Las suites existentes de navegación, cursor, audio, accesibilidad y responsive cubren regresiones.

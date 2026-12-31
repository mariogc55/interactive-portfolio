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

Perfil contiene una entidad geométrica modular opt-in dentro de un renderer PixiJS existente. Su
cuerpo octogonal oscuro contiene un núcleo naranja, un sensor lineal naranja y dos módulos
triangulares. Pointer move alimenta el objetivo del tracker; pointer down dispara saludo para mouse
o curiosidad para touch; Enter/Espacio dispara curiosidad. Las reacciones reorganizan la silueta,
expanden el núcleo, rotan el cuerpo y desplazan los módulos antes de recuperar las transformaciones
base. Las interacciones intencionales publican el evento existente `cursor.click`, por lo que el
efecto RF-004 continúa controlado por el único interruptor global de audio.

El audio RF-004 permanece controlado por el botón global y no se reproduce automáticamente por el
personaje. Inicio y su emblema no fueron modificados. La autonomía RF-015 se integra en un
controlador separado y se interrumpe antes de ejecutar una reacción explícita del visitante.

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

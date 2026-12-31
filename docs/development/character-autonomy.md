# Sistema de comportamiento autónomo RF-015

RF-015 añade autonomía opt-in a personajes existentes sin crear un ticker, un canvas ni una
dependencia de React, PixiJS, GSAP o audio. `CharacterAutonomyController` reutiliza
`CharacterBehaviorMachine` de RF-012 y recibe los deltas del ciclo gráfico propietario.

## Estados y configuración

El ciclo configurable es:

```text
reposo → exploración → gesto → transformación → reposo
```

`AutonomousBehaviorOptions` permite configurar el retraso inicial, intervalos de cada estado,
recuperación después de una interacción, prioridad, probabilidad de transformación, semilla y
límite rectangular de movimiento. Las callbacks reciben progreso normalizado, origen, destino,
personaje y estado, de modo que cada integración decide qué partes geométricas modifica.

La semilla genera destinos deterministas dentro de los límites configurados. El controlador no
conoce ids concretos de partes ni impone una silueta; los callbacks de Perfil aplican desplazamiento
suavizado, oscilación modular y expansión reversible al personaje aprobado de RF-014.

## Propiedad e interacción

La autonomía solo escribe propiedades que su integración declara. En Perfil modifica cuerpo,
núcleo y módulos; el tracker conserva la propiedad del sensor y las reacciones conservan sus
transformaciones durante una interacción. `interruptForInteraction()` cancela el estado autónomo,
restaura la composición base y mantiene una recuperación pausada antes de reanudar el ciclo.

Las interacciones del visitante tienen prioridad y no reproducen audio autónomo. Los efectos
intencionales siguen publicándose por el evento existente de RF-004 y permanecen controlados por
el interruptor global.

## Pausa y ciclo de vida

`pause()` y `resume()` son idempotentes a nivel de integración; `cancel()` restablece el estado
base y deja el controlador pausado; `destroy()` libera el estado y es seguro repetido. Perfil pausa
la autonomía cuando la página está oculta, pierde el foco, se solicita movimiento reducido o existe
una pausa manual. La navegación, el contenido y el emblema de Inicio no dependen del controlador.

## Evidencia

- Núcleo: `src/core/characters/autonomous-behavior-types.ts` y
  `src/core/characters/character-autonomy.ts`.
- Integración: `src/components/characters/InteractiveCharacter.tsx`.
- Unitarias: `tests/unit/character-autonomy.test.ts`.
- E2E: `tests/e2e/character-reactions.spec.ts`, incluyendo autonomía, interrupción y recuperación.

# Sistema de física básica RF-016

RF-016 incorpora una simulación bidimensional propia y limitada en
`src/core/physics/`. No se añade una dependencia externa: ADR-002 establece física limitada
propia en TypeScript y el alcance no necesita un motor completo.

## Arquitectura

- `physics-types.ts` contiene los contratos de cuerpos, formas, vectores, límites y resultados.
- `physics-world.ts` contiene `PhysicsWorld` y `PhysicsBody`, sin dependencias de React, DOM,
  PixiJS o GSAP.
- `physics-geometry-binding.ts` contiene el adaptador opt-in que copia únicamente `x/y` desde
  un cuerpo a una geometría y conserva rotación, escala y estilo.
- El renderer sigue siendo responsable de dibujar; el mundo físico no crea canvas, ticker,
  listener ni recurso gráfico.

La escena Inicio no registra cuerpos físicos. Por tanto, el emblema mantiene su rotación GSAP,
la respuesta al cursor y las partículas RF-009 sin escritura concurrente. Una escena futura puede
crear un mundo, actualizarlo desde el ciclo gráfico existente y aplicar `applyPhysicsPosition()`
solo a recursos explícitamente seleccionados.

## API pública

```ts
const world = new PhysicsWorld({
  gravity: { x: 0, y: 980 },
  bounds: { x: 0, y: 0, width: 320, height: 320 },
});

const body = world.addBody({
  id: 'crate',
  shape: { kind: 'box', width: 20, height: 20 },
  position: { x: 40, y: 40 },
  mass: 2,
});

body.applyForce({ x: 10, y: 0 });
body.applyImpulse({ x: 0, y: -30 });
world.update(deltaMs);
```

`addBody`, `getBody`, `removeBody`, `getSnapshots`, `applyRadialForce`, `pause`, `resume`,
`clear` y `destroy` gestionan el ciclo de vida. Los cuerpos pueden ser dinámicos o estáticos,
activos o suspendidos, y admiten masa, restitución, fricción, amortiguación y escala de gravedad.

## Algoritmo y unidades

- Distancias: unidades lógicas del escenario; tiempo: milisegundos en la API y segundos en la
  integración interna; velocidad: unidades por segundo; aceleración y gravedad: unidades por
  segundo al cuadrado; fuerza: unidades de masa·distancia/segundo²; impulso: masa·distancia/segundo.
- `update(deltaMs)` limita el delta a 100 ms, acumula tiempo y ejecuta pasos fijos de 16,67 ms
  por defecto, con un máximo de 5 subpasos. Si se alcanza el límite, descarta el acumulador
  sobrante para evitar el efecto espiral al recuperar una pestaña.
- La integración es Euler semi-implícita: primero actualiza velocidad con aceleración y fuerzas,
  aplica amortiguación y después posición.
- Las colisiones seleccionadas usan círculos y cajas, impulso normal con restitución y corrección
  posicional acotada. Los límites espaciales corrigen posición y reflejan velocidad.
- `applyRadialForce()` implementa atracción o repulsión lineal dentro de un radio finito.

No se pretende precisión física universal. No se incluyen física 3D, fluidos, cuerpos blandos,
articulaciones, CCD ni resolución avanzada de contactos.

## Límites y ciclo de vida

El mundo admite como máximo 200 cuerpos, 20 subpasos por actualización y valores finitos
validados. La pausa no consume pasos; `resume()` descarta el tiempo acumulado para evitar saltos.
`removeBody`, `clear` y `destroy` liberan referencias. Usar `destroy()` al desactivar una escena
para que StrictMode y SceneManager no conserven cuerpos de una instancia anterior.

Actividad, visibilidad, calidad gráfica y movimiento reducido pueden impedir que la escena invoque
`update()`; no se añade una pausa visible ni se detiene por sí sola la rotación aprobada del Inicio.

## Validación y limitaciones

`tests/unit/physics-world.test.ts` cubre cuerpos dinámicos/estáticos, fuerzas, impulsos, gravedad,
amortiguación, colisiones, rebotes, límites, atracción, repulsión, paso fijo, deltas grandes,
pausa, recuperación, validación, destrucción y equivalencia entre intervalos. La integración en
`tests/integration/pixi-renderer.test.ts` actualiza un fixture físico opt-in y lo entrega al ciclo
del renderer. La suite E2E existente comprueba el renderer real y las regresiones visuales; RF-016
no se activa en la escena productiva, por lo que no se declara rendimiento físico en hardware real.

La medición de pared se ejecuta con `npx vitest run --config vitest.performance.config.ts`.

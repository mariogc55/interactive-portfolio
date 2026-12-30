# Construcción de personajes geométricos RF-011

RF-011 añade un sistema de composición de personajes sobre las primitivas de RF-002. El núcleo
está en `src/core/characters/` y no depende de React, DOM, PixiJS ni GSAP.

## Arquitectura

- `character-types.ts` define las definiciones, partes, referencias a recursos, instancias y
  contratos del resolver.
- `character-builder.ts` valida definiciones y crea `CharacterInstance` independientes.
- Una definición es inmutable y contiene una raíz jerárquica de partes. Cada parte tiene una
  geometría inline o referencia a `GraphicalResourceRegistry`, transformación local, pivote,
  orden de renderizado y descendientes.
- Una instancia antepone su `instanceId` a todos los IDs renderizables, evitando colisiones entre
  personajes construidos desde la misma definición.
- El resultado es un `GeometryGroup` compatible con `PixiGraphicsRenderer`; no se crea otro
  renderer, ticker, canvas ni registro de recursos.

## Sistema de coordenadas y pivotes

Las transformaciones de las partes son locales al grupo padre. PixiJS compone las transformaciones
locales hacia el sistema global al recorrer la jerarquía. El pivote se expresa en coordenadas de la
geometría de la parte: el grupo se coloca en la transformación local y la geometría hija se
desplaza por `-pivot`, de modo que la rotación y escala ocurren alrededor del punto declarado.

El orden de renderizado se resuelve de forma estable antes de construir los hijos. Las primitivas
conservan sus estilos y transformaciones internas; la instancia solo posee la transformación del
grupo de la parte. `setPartTransform()` actualiza únicamente esa transformación, dejando que GSAP,
RF-016 o la interacción controlen una propiedad explícitamente asignada sin sobrescribir las demás.

## API pública

```ts
const builder = new CharacterBuilder(resourceResolver, { maxParts: 256 });
const instance = builder.createInstance(definition, 'hero-instance');

const renderable = instance.getRenderable();
instance.setPartTransform('arm', { rotation: Math.PI / 4 });
const arm = instance.getPartSnapshot('arm');
instance.destroy();
```

`CharacterBuilder.validate()` comprueba identificadores, ciclos, referencias, geometría, valores
finitos y complejidad. `CharacterInstance` proporciona `getRenderable`, `getPartSnapshot`,
`setPartTransform`, `reset` y `destroy`. Las definiciones y las instancias no comparten estado
mutable.

## Validación y ciclo de vida

El límite predeterminado es 256 partes por personaje. Se rechazan IDs vacíos o duplicados,
referencias de recursos inexistentes, ciclos jerárquicos, pivotes/transformaciones no finitos,
escalas no positivas y geometrías inválidas. `destroy()` libera el árbol y el mapa de partes;
StrictMode puede invocarlo de forma idempotente.

La fixture de `tests/integration/pixi-renderer.test.ts` construye un personaje con cuerpo y brazo,
actualiza su articulación y lo entrega al ciclo del renderer. No se registra en la escena Inicio ni
forma parte de la interfaz de producción. La suite E2E valida el renderer real y las regresiones
visuales existentes, mientras que la construcción del personaje se mantiene opt-in.

La fixture de rendimiento mantuvo personajes activos durante 60,02 s: 1 personaje produjo 515
callbacks y 515 snapshots renderizables; 4 produjeron 506 callbacks y 2.024 snapshots; 16,
503 callbacks y 8.048 snapshots; 32, 494 callbacks y 15.808 snapshots. El tiempo acumulado de
actualización fue 78,70 ms, 130,42 ms, 267,83 ms y 433,14 ms respectivamente. `callbacks` son
invocaciones del ciclo temporizado; `snapshots renderizables` son árboles validados, no frames GPU.
La suite E2E existente es la evidencia separada del renderer PixiJS real.

## Preparación para requisitos posteriores

El modelo permite añadir estados de comportamiento, seguimiento, reacciones y autonomía mediante
adaptadores que trabajen sobre `CharacterInstance`. RF-011 no implementa esos comportamientos,
física obligatoria, audio ni personajes visibles permanentes.

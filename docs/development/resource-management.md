# Gestión de recursos gráficos RF-007

RF-007 separa las definiciones reutilizables de los objetos gráficos vivos del renderer. El núcleo de recursos no depende de React, DOM ni PixiJS.

## Organización

- `src/core/resources/resource-types.ts`: contratos de recursos, metadatos e instancias.
- `src/core/resources/resource-registry.ts`: registro, consulta, validación, clonación, instanciación y liberación.
- `src/core/resources/graphical-resource-catalog.ts`: catálogo centralizado de recursos autorizados.
- `src/components/graphics/GeometricScene.tsx`: integración de una instancia con el renderer RF-002.

## API

```ts
const registry = new GraphicalResourceRegistry();
registry.register(resourceDefinition);

const instance = registry.createInstance('resource-id', 'instance-id');
const updated = registry.updateInstance(instance.instanceId, (definition) => definition);

registry.get('resource-id');
registry.getInstance('instance-id');
registry.releaseInstance('instance-id');
registry.remove('resource-id');
registry.clear();
```

El registro rechaza IDs duplicados, recursos inexistentes, definiciones geométricas inválidas y eliminación de recursos con instancias activas. `releaseInstance` es seguro si se invoca más de una vez.

## Catálogo inicial

El catálogo contiene `rf002-geometric-emblem`, cuya definición se obtiene de `createInitialComposition()` sin duplicar primitivas ni cambiar su apariencia. La fuente es código generado por el proyecto y su licencia se registra como `Project source code`.

## Instancias y ciclo de vida

Cada instancia recibe un ID propio y una clonación profunda de la definición. Dos instancias del mismo recurso pueden actualizar sus transformaciones, estilos y grupos internos de forma independiente. El registry conserva las definiciones reutilizables y las instancias activas por separado.

`GeometricScene` crea un registry local, registra el catálogo, obtiene la instancia `geometric-scene-emblem`, la pasa al adaptador PixiJS y libera la instancia y el registry al desmontar. PixiJS continúa siendo propietario de sus objetos gráficos vivos y los destruye mediante el ciclo de vida del renderer.

## Rendimiento y extensiones

La versión actual no carga archivos externos ni usa caché GPU, conteo de referencias o carga diferida: el catálogo contiene una definición geométrica local pequeña. Esas optimizaciones solo se incorporarán si futuros recursos gráficos las justifican. No se implementan audio, escenas, personajes, partículas ni recursos externos en RF-007.

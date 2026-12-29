# Sistema centralizado de eventos RF-020

RF-020 implementa un núcleo Publish/Subscribe independiente de React, DOM, PixiJS, GSAP, WebGL, audio y física. La implementación vive en `src/core/events/` y no requiere dependencias externas.

## Organización y API

- `src/core/events/event-bus.ts`: `EventBus<Events>`, `EventHandler`, `EventDispatchError` y tipos de política de error.
- `src/core/events/event-types.ts`: mapa de contratos de eventos actualmente necesarios.
- `src/components/AppShell.tsx`: crea una instancia estable por ciclo de vida y la libera al desmontar.
- `src/components/navigation/Navigation.tsx`: publica `navigation.section-requested` sin reemplazar enlaces nativos ni el historial.

API pública:

```ts
const bus = new EventBus<EventMap>();
const unsubscribe = bus.subscribe('event-name', (payload) => {
  // payload está tipado por EventMap
});

bus.publish('event-name', payload);
unsubscribe();
bus.listenerCount('event-name');
bus.clear();
```

No existe un singleton global obligatorio. Cada instancia mantiene sus propios suscriptores y puede probarse de forma aislada.

## Contratos actuales

El único contrato de integración real es:

`navigation.section-requested` → `{ sectionId, source: 'link' | 'programmatic' }`

Los dominios de cursor, toque, teclado, scroll, redimensionamiento, visibilidad, escenas, animaciones, gráficos, audio, inactividad y configuración quedan documentados como extensiones futuras. No se crean contratos sin una integración concreta.

## Integración RF-003/RF-031

El `EventBus` también transporta los estados de cursor y las solicitudes/estados del control de animación. `CursorInteractionController` publica estados provenientes de Pointer Events; la navegación y `GeometricScene` consumen esos eventos sin acoplarse al DOM ni duplicar controladores.

RF-021 añade estados tipados de actividad, visibilidad y foco. El adaptador de navegador escucha Page Visibility API y eventos de ventana, mientras el modelo decide las prioridades sin recibir referencias DOM.

## Política de distribución

- Distribución síncrona.
- Suscriptores en orden de registro.
- Se toma una instantánea al comenzar la publicación.
- Una suscripción nueva durante la publicación espera al siguiente evento.
- Una cancelación durante la publicación no altera la instantánea actual.
- Cancelar dos veces es seguro.
- Publicar sin suscriptores no produce efectos.
- Las publicaciones anidadas se ejecutan de forma síncrona y predecible.
- `listenerCount` y `clear` permiten inspección y liberación explícita.

## Errores y ciclo de vida

Los errores de suscriptores no interrumpen a los demás suscriptores. Al finalizar la distribución, el bus lanza `EventDispatchError` con todas las causas si no se configuró una política explícita. Una política `onError` recibe el error agregado y el contexto; solo debe usarse cuando el consumidor tenga una estrategia concreta.

React mantiene la instancia con `useRef`, limpia el bus al desmontar `AppShell` y conserva compatibilidad con StrictMode. La navegación publica notificaciones, pero continúa usando enlaces nativos, fragmentos URL y estado visual propio; el bus no sustituye el estado de React.

## Rendimiento y extensiones futuras

El bus no almacena eventos ni referencias DOM. Para eventos de alta frecuencia se deberán agrupar o limitar publicaciones, evitar renderizados React por evento y coordinar futuras actualizaciones con `requestAnimationFrame` cuando RF-002/RF-006 lo justifiquen. No se implementan listeners globales, bucles por frame, escenas ni motores gráficos en RF-020.

Para incorporar un evento nuevo:

1. Añadir un contrato al mapa tipado solo si existe una integración autorizada.
2. Documentar payload, productor, consumidores y frecuencia esperada.
3. Definir la política de errores y ciclo de vida.
4. Añadir pruebas de publicación, cancelación, aislamiento y desmontaje.
5. Verificar que no se introduce acoplamiento entre presentación, motor, audio o infraestructura.

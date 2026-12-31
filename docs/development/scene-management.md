# Gestión de escenas RF-017

## Alcance

RF-017 incorpora un administrador de escenas reutilizable y agnóstico de React, PixiJS, GSAP y el DOM. El administrador mantiene definiciones por identificador, crea como máximo una instancia activa, coordina cambios serializados y libera la instancia anterior antes de activar la siguiente.

La primera escena funcional es `home`, que reutiliza la composición geométrica de RF-002, el `GraphicalResourceRegistry`, el renderer PixiJS y la secuencia GSAP de RF-006. `profile`, `skills` y `projects` tienen definiciones vacías para demostrar el cambio de ciclo de vida sin adelantar su diseño gráfico.

## Contrato público

El contrato está en `src/core/scenes/scene-manager.ts`:

- `SceneDefinition`: identificador único y fábrica `create(context)`.
- `SceneContext`: `AbortSignal` para que una fábrica pueda cancelar trabajo asíncrono obsoleto.
- `SceneInstance`: operaciones opcionales `activate`, `pause`, `resume` y obligatoria `dispose`.
- `SceneManager.register`: rechaza identificadores vacíos o duplicados.
- `SceneManager.activate`: valida la escena, serializa la operación y evita reactivar la escena ya activa.
- `SceneManager.deactivate`, `pause`, `resume` y `dispose`: exponen el ciclo de vida de forma explícita.
- `SceneNotFoundError`, `SceneManagerError` y `SceneLifecycleError`: distinguen solicitudes inválidas y fallos de ciclo de vida.

Las operaciones de cambio devuelven `Promise<void>`. Una solicitud nueva invalida las anteriores que todavía no han confirmado su instancia. Si una fábrica ignora la señal de cancelación y entrega una instancia tardía, el administrador la dispone inmediatamente y no la activa.

## Ciclo de vida

1. `register` almacena una definición, sin crear recursos.
2. `activate(id)` comprueba el identificador y asigna una versión de solicitud.
3. La instancia activa se dispone antes de crear la nueva; sus timelines se cancelan antes de destruir sus recursos.
4. La fábrica recibe un `AbortSignal` y crea la instancia.
5. `activate` se ejecuta solo si la solicitud sigue vigente.
6. `pause` y `resume` se delegan a la instancia activa.
7. `deactivate` o un cambio de escena llama a `dispose` y deja el administrador sin escena activa.
8. `dispose` invalida solicitudes pendientes, libera la escena activa y elimina las definiciones.

Los fallos de `create`, `activate`, `pause`, `resume` y `dispose` se envuelven en `SceneLifecycleError` con escena, operación y causa original. El componente gráfico conserva el contenido HTML y activa su fallback cuando la creación de PixiJS falla.

## Integración

`App` crea un único `EventBus<PortfolioEventMap>` y lo comparte con `AppShell`, `Navigation` y `GeometricScene`. La navegación publica `navigation.section-requested` al comenzar una navegación y `navigation.section-confirmed` después de la carga inicial o de `hashchange`.

El administrador reacciona al segundo evento, no a la intención inicial. Por ello los fragmentos directos, las recargas y el historial siguen dependiendo de los enlaces HTML y del navegador. El cambio a `home` monta un solo canvas; al salir se cancela GSAP, se destruye PixiJS y se liberan la instancia y el registro gráfico. RF-018 coordina además una transición visual independiente y cancelable sobre las secciones, sin retrasar la navegación nativa. StrictMode puede montar el efecto dos veces, pero las solicitudes obsoletas se invalidan y no dejan recursos activos.

## Prevención de fugas y limitaciones

- No se crean tickers adicionales: GSAP actualiza el renderer existente mediante `renderFrame`.
- No se permite montar una segunda aplicación PixiJS en el mismo renderer.
- La escena gráfica no captura eventos ni sustituye el contenido semántico.
- `prefers-reduced-motion` conserva la composición estática.
- Las transiciones visuales de RF-018 se mantienen separadas del ciclo de escena; el resto de responsabilidades gráficas conservan sus propietarios.
- El `AbortSignal` es cooperativo: una fábrica externa debe observarlo para cancelar trabajo costoso.
- La carga inicial sigue incluyendo PixiJS y GSAP. La división de chunks y la carga diferida quedan como optimizaciones futuras; no se altera el umbral de Vite para ocultar la advertencia.

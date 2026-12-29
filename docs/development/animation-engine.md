# Motor de animaciones RF-006

RF-006 incorpora GSAP `3.15.1` como dependencia de producción. GSAP se distribuye bajo su Standard “no charge” license; revisar las condiciones oficiales antes de añadir usos o plugins adicionales.

## Arquitectura

- `src/core/animation/types.ts`: contratos independientes de GSAP, PixiJS, React y DOM.
- `src/infrastructure/animation/gsap/gsap-animation-adapter.ts`: adaptador GSAP y control de timelines.
- `src/infrastructure/graphics/pixi/pixi-graphics-renderer.ts`: expone proxies tipados para propiedades animables de PixiJS.
- `src/components/graphics/GeometricScene.tsx`: crea la primera secuencia real sobre instancias de RF-007.

## API y convenciones

Los contratos usan unidades explícitas:

- Duración y delay: segundos.
- Rotación: radianes, coherentes con PixiJS.
- Escala, opacidad y posiciones: valores numéricos de las instancias PixiJS.

`AnimationAdapter.create()` recibe pasos tipados y devuelve un `AnimationHandle` con `play`, `pause`, `resume`, `restart`, `stop`, `cancel`, `seek` e `isActive`.

GSAP queda encapsulado en el adaptador; los modelos no importan GSAP. `kill()` libera la timeline y sus referencias al cancelar.

## Primera secuencia

La composición `rf002-geometric-emblem` ejecuta una secuencia finita de aproximadamente cuatro segundos:

- Cuadrado exterior: rotación completa alrededor de su centro.
- Círculo interior: estable.
- Triángulo: oscilación angular suave.
- Punto central: pulsación de escala y retorno al valor inicial.

La secuencia no repite indefinidamente y finaliza estable. Con `prefers-reduced-motion`, la composición permanece estática.

La prueba E2E observa el estado real de la secuencia (`playing` y `complete`) en el contenedor y conserva la validación de canvas operativo. Las capturas PNG de un canvas WebGL no se usan como aserción temporal porque el framebuffer PixiJS no se preserva entre capturas por defecto; el cambio real se valida mediante Chromium y el ciclo de timeline, mientras la inspección visual manual se realiza en navegador.

## Renderizado y ciclo de vida

GSAP modifica proxies de transformación que apuntan a objetos PixiJS existentes. No se reconstruyen figuras ni se clonan definiciones por frame. `onUpdate` solicita un único `renderFrame()` del renderer; no se añade un ticker paralelo.

La timeline se crea después de que el renderer esté listo y se cancela antes de destruir recursos. React StrictMode, desmontaje, fallback y errores del renderer conservan el ciclo de vida de RF-002/RF-007.

## Rendimiento y límites

El entry principal aumenta al incorporar GSAP/PixiJS; el bundle actual debe medirse con el build antes de publicar. No se declara un objetivo universal de FPS: la secuencia se valida en Chromium emulado y no certifica dispositivos físicos. No se implementan todavía física, partículas, personajes, audio, escenas, scroll ni interacción del cursor.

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

La escena `home` usa una secuencia específica de escena que repite sus cuatro segundos de forma indefinida mientras está activa:

- Cuadrado exterior: rotación completa alrededor de su centro.
- Círculo interior: estable.
- Triángulo: oscilación angular suave.
- Punto central: pulsación de escala y retorno al valor inicial.

El cuadrado parte de la rotación real de su proxy PixiJS (`Math.PI / 4`, 45 grados). La meta de cada ciclo se calcula como `rotacionInicial + 2 * Math.PI`, es decir, 405 grados. No se vuelve a sumar la rotación inicial de la definición geométrica, y `ease: 'none'` mantiene velocidad angular uniforme.

El ciclo termina visualmente en el mismo estado de referencia para evitar saltos al repetir. El contrato global de `AnimationAdapter` conserva `repeat` como una opción por secuencia; la repetición indefinida no se impone a futuras animaciones finitas. Con `prefers-reduced-motion`, la composición permanece estática.

La prueba E2E observa el estado real `playing`, compara capturas del canvas entre ciclos y verifica la pausa/reanudación accesible. La inspección manual de Chromium también confirma continuidad después de 60 segundos.

## Renderizado y ciclo de vida

GSAP modifica proxies de transformación que apuntan a objetos PixiJS existentes. No se reconstruyen figuras ni se clonan definiciones por frame. `onUpdate` solicita un único `renderFrame()` del renderer; la respuesta del cursor solicita su propio render cuando cambia `x/y`, incluso si la timeline automática está pausada. No se añade un ticker paralelo.

La timeline se crea después de que el renderer esté listo y se cancela antes de destruir recursos. React StrictMode, desmontaje, fallback y errores del renderer conservan el ciclo de vida de RF-002/RF-007.

Las APIs internas de pausa/reanudación permanecen disponibles para visibilidad, foco y ciclo de vida, pero RF-021 no expone controles visibles de reproducción en la cabecera. La evaluación de pausa accesible para el visitante queda pendiente de RF-033/RF-034.

## Rendimiento y límites

El entry principal aumenta al incorporar GSAP/PixiJS; el bundle actual debe medirse con el build antes de publicar. No se declara un objetivo universal de FPS: la secuencia se valida en Chromium emulado y no certifica dispositivos físicos. No se implementan todavía física, partículas, personajes, audio, escenas, scroll ni interacción táctil avanzada.

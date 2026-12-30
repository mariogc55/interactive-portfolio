# Sistema de audio RF-004

RF-004 implementa audio opt-in mediante un núcleo independiente y un adaptador Web Audio API.
No se reproduce audio al cargar la aplicación, no se incorporan archivos sonoros al repositorio y
no se añaden controles visibles ni cambios a la interfaz aprobada.

## Arquitectura

- `src/core/audio/audio-types.ts` define recursos, categorías, adaptadores, handles, snapshots y
  eventos.
- `src/core/audio/audio-manager.ts` gestiona registro, desbloqueo, reproducción, volúmenes, mute,
  pausa, visibilidad, concurrencia, errores y destrucción.
- `src/infrastructure/audio/web-audio-adapter.ts` implementa el adaptador con `AudioContext`,
  `AudioBuffer`, `AudioBufferSourceNode` y `GainNode`.

El núcleo no importa React, DOM, PixiJS ni GSAP. El adaptador es la única capa que conoce Web Audio.
No se añadió Howler porque las APIs nativas cubren el alcance y evitan una dependencia adicional.

## API y reproducción autorizada

```ts
const manager = new AudioManager({ adapter: new WebAudioAdapter(), maxConcurrentEffects: 8 });
await manager.unlock(); // llamar únicamente desde una interacción válida del visitante
await manager.register({ id: 'effect', category: 'effect', data: pcmWavArrayBuffer });
const playback = await manager.play('effect', { volume: 0.25 });
playback.pause();
playback.resume();
playback.stop();
```

`unlock()` es obligatorio y explícito. Si el adaptador no soporta audio, la operación falla de forma
controlada y el contenido principal permanece independiente. Los recursos se validan antes de
registrarse. La música activa no se reinicia al solicitar de nuevo el mismo recurso; los efectos se
limitan mediante `maxConcurrentEffects`, deteniendo primero el más antiguo cuando se alcanza el
límite.

## Volumen, mute y ciclo de vida

El volumen efectivo es `local × categoría × master`; `setMuted(true)` fuerza el gain a cero sin
perder el estado de reproducción. `pauseAll`, `resumeAll`, `stop` y `handleVisibility` coordinan
reproducciones. El host de actividad/visibilidad puede llamar `handleVisibility(false)` al ocultar la
página y restaurar después. SceneManager debe conservar el manager entre cambios de sección cuando
la música deba continuar, y detener únicamente los recursos de la escena que sean propietarios.

`destroy()` detiene y libera todos los handles, borra recursos decodificados, cierra el
`AudioContext` y puede llamarse repetidamente. Los listeners y callbacks asociados a reproducciones
terminadas se liberan al retirar cada handle.

## Eventos e integración

El manager puede publicar `audio.unlocked`, `audio.played`, `audio.stopped`, `audio.error` y
`audio.state-changed` en el `EventBus`. La integración con actividad, visibilidad y escenas es
explícita y no crea loops adicionales. RF-006 puede coordinar animaciones con eventos de audio, pero
ningún sistema debe escribir simultáneamente la misma propiedad sin una política de propiedad.

No se incluyen música comercial, servicios externos, credenciales ni recursos protegidos. La fixture
usa un WAV PCM corto generado en memoria únicamente para verificar el camino real del navegador.

## Pruebas y evidencia

- `tests/unit/audio-manager.test.ts` cubre desbloqueo, registro, reproducción, volúmenes, mute,
  límites, visibilidad, errores, independencia y destrucción mediante un adapter de prueba.
- `tests/fixtures/audio-renderer.spec.ts` usa Chromium y `WebAudioAdapter` real. Hace click en una
  acción de desbloqueo, crea un contexto, decodifica un buffer PCM, inicia un source y espera su
  finalización. Comprueba el funcionamiento del camino Web Audio; no afirma audibilidad humana.
- `tests/performance/audio-performance.test.ts` mantiene el manager activo durante al menos 60 s
  con un adapter controlado. `wallTimeMs` está en milisegundos, `callbacks` y `volumeUpdates` son
  actualizaciones del manager y `activeInstances` es el número de handles activos; no son frames
  GPU ni una medición de audibilidad.

La suite de audio respeta la separación del proyecto: unit/integration en Vitest general, benchmarks
en el perfil independiente, E2E de producción con preview y fixture específica con Vite dev.

## Integración real RF-004

`App` crea una única instancia compartida de `AudioManager<PortfolioEventMap>` con
`WebAudioAdapter`. El botón accesible de la cabecera es el único punto de desbloqueo y alterna
activación/silenciamiento. El efecto `home-interaction-effect` se registra solo después del primer
desbloqueo. El listener de `cursor.click` ya existente en el EventBus solicita la reproducción; no se
añade un listener nuevo al canvas ni se reproduce audio por carga, movimiento de cursor o navegación.

La integración escucha `visibility.changed` para pausar y reanudar reproducciones. El cleanup de
`App` destruye el manager con una ventana idempotente compatible con React StrictMode. El control
usa HTML nativo, teclado y touch, y conserva la estética negra/naranja mediante CSS Modules.

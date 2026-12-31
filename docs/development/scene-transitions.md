# Sistema de transiciones entre escenas RF-018

RF-018 añade transiciones visuales breves entre las secciones existentes sin reemplazar la
navegación HTML ni el ciclo de vida de RF-017.

## Arquitectura

`SceneTransitionController` es un núcleo tipado que recibe un `AnimationAdapter` y objetivos
animables por escena. Mantiene una única transición activa, cancela la anterior antes de iniciar
una solicitud nueva y restaura todos los objetivos a su estado base al completar, cancelar o
destruirse. La duración y el easing son configurables; el valor predeterminado es breve y suave.

`GeometricScene` conecta el controlador con `SceneManager` y `GsapAnimationAdapter`. Las secciones
Inicio, Perfil, Habilidades y Proyectos exponen objetivos DOM mínimos que animan únicamente opacidad
y un desplazamiento vertical temporal mediante `--scene-transition-y`. El layout, el scroll y los
hashes siguen siendo propiedad del navegador y de `Navigation`.

## Ciclo de vida y concurrencia

Una transición se solicita después de `navigation.section-confirmed`, mientras `SceneManager`
serializa la activación, destrucción y liberación de la escena gráfica. Las solicitudes rápidas
cancelan la transición visual obsoleta y el manager invalida las operaciones de escena obsoletas.
El controller se destruye junto con `GeometricScene`; no crea tickers ni listeners globales.

Si `prefers-reduced-motion` está activo, el controller cancela y restablece inmediatamente sin
animar. Un fallo de renderer no bloquea la navegación ni el contenido HTML. Audio, personajes,
partículas y el fallback del renderer mantienen sus propietarios y contratos existentes.

## Evidencia

- Núcleo: `src/core/scenes/scene-transition-controller.ts`.
- Integración: `src/components/graphics/GeometricScene.tsx` y `src/app/App.module.css`.
- Unitarias: `tests/unit/scene-transition-controller.test.ts`.
- Navegación y regresión: `tests/e2e/navigation.spec.ts`.

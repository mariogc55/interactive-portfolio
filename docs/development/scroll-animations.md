# Animaciones vinculadas al desplazamiento RF-019

RF-019 añade animaciones sutiles y reversibles vinculadas al scroll nativo sin capturar la rueda,
el touch, el teclado, el zoom ni los hashes. `ScrollAnimationController` vive en infraestructura y
recibe el contenedor semántico de `AppShell`; calcula el progreso mediante el modelo puro de
`src/core/scroll/scroll-animation-model.ts`.

## Funcionamiento

- El progreso normalizado depende del centro de cada `section` respecto al centro del viewport.
- `requestAnimationFrame` agrupa los eventos `scroll` y `resize`; no se crea un loop permanente.
- `IntersectionObserver` limita la actualización a secciones visibles y restablece las que salen del
  área observable.
- Las variables `--scroll-*` controlan únicamente opacidad, escala y desplazamiento sutil. RF-018
  conserva su propiedad sobre `--scene-transition-y`; ambas transformaciones se componen en CSS.
- Movimiento reducido, pestaña oculta, foco perdido y pausa manual eliminan las variables y dejan
  el contenido en su estado base.

## Ciclo de vida

El controlador se crea una vez en `AppShell`, comparte el `EventBus` de actividad y se destruye al
desmontar. El cleanup cancela RAF, listeners e `IntersectionObserver` y elimina estilos inline.
Inicio, Perfil, Habilidades y Proyectos mantienen su layout y contenido; no se añaden controles,
rutas, audio ni personajes.

## Evidencia

- Modelo: `src/core/scroll/scroll-animation-model.ts`.
- Controller: `src/infrastructure/scroll/scroll-animation-controller.ts`.
- Integración: `src/components/AppShell.tsx` y `src/app/App.module.css`.
- Unitarias: `tests/unit/scroll-animation.test.ts`.
- E2E: `tests/e2e/responsive.spec.ts`, `tests/e2e/navigation.spec.ts` y suites existentes.

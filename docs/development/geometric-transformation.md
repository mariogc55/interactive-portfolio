# Sistema de transformación geométrica RF-010

RF-010 añade un núcleo de transformación de contornos reutilizable. El módulo está en
`src/core/geometry/transformation.ts` y no importa React, DOM, PixiJS ni GSAP.

## Alcance

- Convierte contornos cerrados con cualquier cantidad válida de vértices a una malla común.
- Remuestrea por longitud de perímetro, no por índice de vértice.
- Elimina duplicados de cierre y rechaza puntos no finitos, áreas nulas y límites inválidos.
- Prueba las dos orientaciones y todos los desplazamientos cíclicos para conservar una correspondencia estable de punto inicial y sentido.
- Interpola puntos con progreso normalizado, `linear`, `ease-in`, `ease-out` o `ease-in-out`.
- Permite pausar, reanudar, avanzar, buscar, cancelar, finalizar, invertir y destruir una transformación.
- Limita cada transformación a 2048 puntos y 10 minutos de duración.

Una transformación de contorno modifica la posición de sus vértices. No es un alias de rotación,
traslación o escala: esas propiedades siguen perteneciendo a `GeometryTransform`.

## API pública

`GeometryTransformation` recibe dos `GeometryContour` y `durationMs`. `start()`, `pause()`,
`resume()`, `advance(deltaMs)`, `seek(progress)`, `reverse()`, `cancel()` y `dispose()` forman
el ciclo de vida. `advance()` está pensado para el ciclo de actualización existente; no crea un
Ticker ni un canvas adicional.

El callback `onUpdate` recibe `{ progress, points, state }`. El resultado puede convertirse en
un primitive `contour` de geometría y entregarse a `PixiGraphicsRenderer.renderDynamic()`.
El registro de recursos continúa siendo el propietario de las definiciones e instancias y
conserva la definición original para poder cancelar o liberar la instancia sin mutarla.

## Integraciones y restricciones

- El renderer PixiJS dibuja `contour` junto a las primitivas existentes y reutiliza su objeto por ID.
- GSAP puede conducir `seek()` desde el adaptador RF-006 mediante `onUpdate`; la política de
  movimiento reducido evita iniciar la transición decorativa.
- SceneManager sigue siendo responsable de cancelar y destruir la transformación al abandonar
  una escena.
- EventBus, actividad/visibilidad y calidad gráfica pueden detener el ciclo de actualización sin
  cambiar el modelo geométrico.
- RF-008 y RF-009 pueden producir contornos o componentes, pero RF-010 no añade una demostración
  permanente al Inicio ni modifica el emblema aprobado.

## Validación

`tests/unit/transformation.test.ts` cubre remuestreo entre cantidades diferentes, estados,
progreso fuera de rango, easing, correspondencia estable, reversibilidad, cancelación,
configuración inválida, geometría degenerada y destrucción. `tests/integration/pixi-renderer.test.ts`
comprueba el primitive `contour` en el renderer de la suite de integración y su ciclo de vida
de objetos gráficos.

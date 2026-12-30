# Sistema de partículas RF-009

## API y límites

`ParticleSystem` es un núcleo independiente de React, DOM, PixiJS y GSAP. Permite registrar emisores geométricos, emitir partículas con origen, actualizar posiciones por delta temporal, consultar estados activos, liberar partículas y destruir el sistema.

Cada emisor configura primitiva, velocidad, dirección, tamaño, rotación, opacidad y tiempo de vida. El pool usa IDs estables (`particle-<slot>`) y un presupuesto finito; el máximo global es 500 y la demostración de Inicio usa un emisor de 12 partículas.

Los deltas superiores a 100 ms se limitan para evitar procesar de golpe el tiempo acumulado tras pausas u ocultación. Las partículas expiradas vuelven al pool y no crecen indefinidamente en memoria.

## Integración

El clic o contacto intencional sobre el emblema emite un burst naranja temporal. `PixiGraphicsRenderer.renderDynamic()` actualiza únicamente los nodos de partículas, sin reconstruir la geometría base. La emisión se deshabilita cuando el estado de actividad no permite decoración o cuando `prefers-reduced-motion` está activo.

El presupuesto puede ajustarse por perfil RF-032: 12 partículas en `high`, 8 en `medium` y 4 en `reduced`. No se crea un ticker por partícula; la actualización usa el ciclo GSAP/renderer existente.

## Alcance y limitaciones

No se implementan física, gravedad, colisiones, audio, personajes ni comportamiento autónomo. La demostración no muestra partículas permanentes, no intercepta scroll o controles HTML y libera el pool al destruir la escena.

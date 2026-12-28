# ADR-002: Renderizado gráfico separado de la interfaz

**Estado:** Adoptada como selección tecnológica; validación en desarrollo pendiente.

## Contexto
Las figuras y personajes requieren interacción, composición, reutilización, efectos y estabilidad en diferentes dispositivos.

## Decisión
PixiJS 2D como renderer principal; GSAP para secuencias complejas; CSS y APIs nativas para transiciones sencillas. Física limitada propia en TypeScript. HTML Audio y Web Audio API para audio. Controlar la implementación mediante adaptadores, un ciclo gráfico coordinado y calidad adaptable; proporcionar fallback HTML/SVG.

## Alternativas
SVG/Canvas nativos como motor único, Three.js para 3D, Phaser como motor de videojuegos, WebGL directo, Motion, Anime.js, Lottie, Matter.js y Howler. No incorporar estas dependencias inicialmente sin demostrar necesidad.

## Consecuencias
Mayor capacidad gráfica, pero coste adicional de GPU, memoria y bundle; cargar el renderer de forma diferida y probar el consumo. No garantizar FPS hasta medir. Revisar compatibilidad del renderer y licencia de GSAP en la versión instalada. Evitar duplicación de bucles y modificaciones concurrentes de propiedades.

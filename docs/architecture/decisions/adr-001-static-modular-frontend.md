# ADR-001: Frontend estático y modular

**Estado:** Adoptada para planificación.

## Contexto
El portafolio debe ser interactivo, mantenible y publicable en GitHub Pages, sin afectar el sitio anterior ni requerir servicios privados.

## Decisión
Utilizar TypeScript, React, Vite, CSS nativo y CSS Modules. Separar presentación, aplicación, núcleo, motor e infraestructura. Navegar mediante secciones y anclajes. No introducir backend, microservicios, base de datos ni router complejo inicialmente.

## Alternativas
HTML y JavaScript sin framework (menor dependencia pero más trabajo de composición), Vue, Svelte y Angular (otros ecosistemas y costes de integración). Una plataforma con servidor propio no es necesaria para el alcance actual.

## Consecuencias
Despliegue estático reproducible. Mantener rutas base correctas, estado y contenido en cliente; no almacenar secretos en frontend. No depender de efectos visuales para acceder al contenido. Validar el build en subruta.

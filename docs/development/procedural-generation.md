# Generación procedural RF-008

## API

`generateProceduralComposition(config)` vive en `src/core/procedural/procedural-generator.ts` y devuelve un `GeometryGroup` compatible con RF-002. La configuración incluye identificador, semilla entera, cantidad, primitiva, distribución, límites, rango de tamaño, rango de rotación, rango de escala y estilo.

Las distribuciones disponibles son `ring`, `grid` y `random`. El generador usa un PRNG determinista basado en la semilla; la misma configuración produce la misma jerarquía, IDs y transformaciones. Las variaciones de semilla producen composiciones diferentes de forma reproducible.

## Validación y límites

- Cantidad entre 1 y 200 elementos.
- Semilla entera finita.
- Límites positivos y finitos.
- Rangos ordenados y finitos.
- Tamaños y escalas positivos.
- IDs derivados de forma estable (`<id>-element-<index>`).

El generador no crea recursos por frame ni mantiene estado mutable entre llamadas. Las definiciones pueden registrarse en `GraphicalResourceRegistry`, instanciarse y liberarse como cualquier recurso geométrico.

## Integración y extensiones

RF-008 mantiene una fixture de integración en `tests/integration/pixi-renderer.test.ts`: genera una composición, la registra, crea una instancia y la renderiza con el adaptador PixiJS. La fixture no forma parte de la interfaz de producción; el emblema de Inicio conserva exclusivamente sus cuatro componentes aprobados.

Futuras escenas pueden reutilizar el generador para crear composiciones configurables sin almacenar un diseño gráfico por variante. La generación durante ejecución debe ser explícita, acotada y separada del ciclo de renderizado.

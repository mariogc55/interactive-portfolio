# Estándares de programación

## Principios

Clean Code, SOLID cuando corresponda, DRY, KISS, YAGNI, separación de responsabilidades, tolerancia a fallos y mejora progresiva. Evitar sobrearquitectura y abstraer solo cuando exista una necesidad.

## Nomenclatura

Código en inglés; documentación técnica en español. Mantener las ramas descriptivas en español establecidas en el catálogo.

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Variables y funciones | camelCase | pointerPosition / createCharacter |
| Constantes globales | UPPER_SNAKE_CASE | MAX_PARTICLES |
| Clases, interfaces, tipos | PascalCase | SceneManager / GeometricShape |
| Componentes React | PascalCase | ProjectCard.tsx |
| Hooks | camelCase | usePointer.ts |
| Directorios y módulos generales | kebab-case | scene-management / scene-manager.ts |
| Pruebas unitarias e integración | .test.ts / .test.tsx | geometry.test.ts |
| Pruebas E2E | .spec.ts | navigation.spec.ts |

Usar nombres descriptivos y evitar comentarios redundantes. Documentar contratos, decisiones o invariantes que no resulten evidentes.

## Formato

UTF-8, dos espacios, sin tabulaciones, LF, línea final, sin espacios finales (excepto Markdown donde sea significativo), comillas simples en JS/TS, punto y coma, ancho objetivo de 100 caracteres. EditorConfig y Prettier deberán reflejar estas convenciones cuando se implemente su configuración. Las convenciones de formato no sustituyen el análisis estático.

## TypeScript

- Activar strict; evitar any salvo excepción documentada; preferir unknown y validación de tipos.
- Definir contratos entre módulos y tipos explícitos para interfaces públicas cuando sea útil.
- Evitar variables globales mutables y estado oculto innecesario.
- Mantener funciones con responsabilidades claras; eliminar código muerto.
- Evitar dependencias circulares y acoplamiento no autorizado.

## React y motor gráfico

- Componentes funcionales y hooks compartidos cuando exista reutilización.
- Limpiar efectos, referencias, listeners y suscripciones.
- Separar lógica gráfica de presentación; evitar renderizados React por cada fotograma.
- Coordinar una actualización gráfica, usar delta temporal y controlar saltos al reactivar.
- Reutilizar recursos sin duplicación, con ciclo de vida y límites claros.
- Reducir trabajo de GPU/CPU cuando no sea visible o el dispositivo lo requiera.
- Evitar conflicto entre animaciones; mantener navegación y contenido accesibles.
- Respetar movimiento reducido y alternativas de teclado, pantallas táctiles y calidad gráfica.
- Proporcionar recuperación y fallback, no depender de audio ni de animaciones esenciales.

## Seguridad, privacidad y repositorio limpio

No incorporar contraseñas, tokens, secretos, datos personales no aprobados, código dinámico inseguro ni tracking sin aprobación. Validar datos que provengan de almacenamiento o entradas externas y evitar HTML no confiable. Auditar dependencias y conservar licencias. No incluir configuraciones personales, historiales auxiliares, temporales u otros archivos que no sean necesarios para desarrollar, mantener o publicar el proyecto. Respetar atribuciones obligatorias y documentar resultados de forma veraz.

## Revisión

Verificar alcance y criterios del requisito, diff, contratos, fallos, recursos, accesibilidad, pruebas y documentación. Corregir antes de entregar, repetir las comprobaciones afectadas y declarar las limitaciones no resueltas. Ningún requisito se da por terminado sin la definición de terminado del plan de pruebas.

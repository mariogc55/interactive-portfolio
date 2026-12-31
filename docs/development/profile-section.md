# Sección Perfil RF-024

Perfil presenta únicamente la información autorizada disponible en `siteContent.profile`:
el título `Frontend Developer`, el resumen académico/profesional y las tres áreas de interés
que ya aparecen en los datos del propietario: desarrollo de software, inteligencia artificial y
Retrieval-Augmented Generation (RAG). El contenido se mantiene en `src/content/` y la interfaz
solo lo consume, por lo que puede actualizarse sin modificar el diseño.

## Composición visual

La sección conserva el fondo negro, el naranja (`#FF7900`) y el naranja oscuro existentes. El
contenido usa una columna de lectura y una columna contenida para el personaje. Las áreas de
interés se muestran como etiquetas de lectura rápida; no se agregan competencias, experiencia,
certificaciones ni ubicación no autorizadas.

El personaje es una única instancia `rf014-profile-instance` sobre un único renderer PixiJS. Su
silueta modular combina núcleo octogonal oscuro, núcleo cuadrado naranja, centro negativo negro,
halo octogonal, dos órbitas circulares, dos nodos cuadrados, sensor lineal y dos módulos
triangulares exteriores. Los rellenos son selectivos para conservar el espacio negativo. No tiene
rostro infantil ni ojos blancos; su personalidad se comunica mediante reorganización geométrica.

## Interacción y estados

- El seguimiento orienta el sensor y desplaza suavemente el cuerpo dentro de límites contenidos.
- Pointer down de mouse/pen provoca `salute`; touch y teclado (`Enter`/`Space`) provocan
  `curiosity`. Las reacciones existentes `surprise` y `evasion` permanecen disponibles para el
  controlador compartido.
- `salute` oscila el módulo y su nodo; `surprise` separa órbitas y expande halo/núcleo; `evasion`
  desplaza y gira la entidad; `curiosity` reorganiza módulos y órbitas.
- Cada reacción tiene `onExit` explícito y la autonomía usa `resetAutonomyVisuals`, por lo que la
  composición vuelve a su estado base sin duplicar motores.
- El ciclo autónomo sigue siendo reposo, exploración, gesto y transformación. Las interacciones
  intencionales interrumpen la autonomía y tienen prioridad.
- `prefers-reduced-motion`, visibilidad, foco, pausa manual y cleanup se gestionan mediante los
  controladores existentes. No hay audio autónomo, por scroll ni por seguimiento.

## Evidencia

- Integración: `src/app/App.tsx`, `src/components/characters/InteractiveCharacter.tsx`.
- Contenido: `src/content/models.ts`, `src/content/site.ts`.
- Estilos: `src/app/App.module.css`, `src/components/characters/InteractiveCharacter.module.css`.
- Pruebas: `tests/unit/site.test.ts`, `tests/integration/App.test.tsx` y
  `tests/e2e/character-reactions.spec.ts`.

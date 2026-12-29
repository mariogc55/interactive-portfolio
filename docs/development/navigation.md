# Arquitectura de navegación RF-022

RF-022 utiliza enlaces HTML nativos y fragmentos de URL sobre la página única. No incorpora React Router ni otra dependencia de navegación. El sistema funciona independientemente del motor geométrico, las animaciones, el audio y las interacciones futuras.

## Modelo de secciones

El contrato `NavigationSection` está en `src/content/navigation-model.ts` y las definiciones centralizadas en `src/content/navigation.ts`. Cada sección tiene:

- Identificador estable.
- Etiqueta accesible.
- Destino como fragmento (`#home`, por ejemplo).
- Orden de presentación.
- Disponibilidad explícita.

`getNavigationSections()` filtra las secciones disponibles y las ordena. Actualmente se publican enlaces a Inicio, Perfil, Habilidades y Proyectos porque tienen contenido autorizado en RF-029. Formación y experiencia, y Contacto, permanecen fuera del menú mientras sus datos sigan vacíos.

## Componentes

- `src/components/navigation/Navigation.tsx`: encabezado, landmark `nav`, enlaces y estado `aria-current`.
- `src/components/navigation/Navigation.module.css`: estilos responsive de la navegación.
- `src/components/AppShell.tsx`: integra el encabezado, enlace para saltar al contenido y el landmark principal.
- `src/app/App.tsx`: define los destinos estructurales mínimos usando contenido centralizado.

Los componentes no duplican etiquetas, destinos ni disponibilidad. Las secciones mantienen IDs únicos y usan `scroll-margin-top` para el desplazamiento por fragmentos.

## Accesibilidad

La navegación usa elementos `header`, `nav`, `main`, `section`, enlaces nativos y un enlace de salto al contenido principal. El foco visible proviene de los fundamentos globales del proyecto. El menú no requiere JavaScript para abrirse o cerrarse, por lo que teclado, mouse y pantalla táctil usan el comportamiento nativo. `prefers-reduced-motion` continúa siendo respetado por los tokens existentes.

La prueba automatizada de axe-core se conserva, pero no se interpreta como certificación completa de WCAG; la revisión manual de teclado y lector de pantalla sigue siendo necesaria.

## Incorporar una sección

1. Añadir el identificador al tipo `NavigationSectionId`.
2. Añadir una sola definición ordenada en `src/content/navigation.ts`.
3. Hacer que `hasContentForSection` exija contenido autorizado antes de marcarla disponible.
4. Crear el destino semántico en la composición de `App` o en el componente de sección correspondiente.
5. Añadir pruebas de modelo, enlace, fragmento, recarga, historial y accesibilidad.
6. Actualizar esta documentación y la matriz de trazabilidad con evidencia real.

No crear enlaces a destinos inexistentes ni presentar categorías vacías como secciones definitivas.

## Limitaciones

Esta implementación no añade navegación a Contacto ni a Formación y experiencia porque todavía no existe contenido autorizado para esas categorías. Tampoco implementa navegación activa basada en scroll, transiciones, escenas, eventos, audio o animaciones; esas integraciones pertenecen a requisitos posteriores.

# Especificación de requisitos no funcionales

**Proyecto:** interactive-portfolio  
**Versión:** 1.0.0 — Línea base de planificación  
**Estado:** definidos, pendientes de validación.

Los 33 RNF son transversales. Cuando requieran infraestructura independiente, se trabajará en ramas `feature/rnf-XXX-descripcion`. Las referencias de calidad son ISO/IEC 25010, WCAG 2.2 AA y buenas prácticas OWASP, sin declarar certificación. Las métricas son objetivos iniciales: deben verificarse con perfiles de hardware, navegador y red documentados y aprobados antes de aceptar una medición. No se han ejecutado pruebas del producto.

## 1. Rendimiento y eficiencia

### RNF-001 — Fluidez de animaciones
- Buscar una velocidad estable de 60 FPS en dispositivos de referencia compatibles.
- Mantener un objetivo mínimo de 30 FPS en modo gráfico reducido.
- Evitar interrupciones perceptibles durante transiciones.
- Adaptar la complejidad gráfica a los recursos disponibles.

**Criterio de aceptación:** Mantener los objetivos de FPS establecidos durante una prueba representativa de interacción de 60 segundos.

### RNF-002 — Tiempo de carga
- Priorizar la carga del contenido principal.
- Cargar los recursos secundarios progresivamente.
- Evitar que las animaciones bloqueen la presentación inicial.
- Optimizar JavaScript, CSS, imágenes y fuentes.

**Criterio de aceptación:** LCP ≤ 2,5 segundos bajo condiciones previamente definidas.

### RNF-003 — Consumo de memoria
- Evitar fugas de memoria.
- Reutilizar los objetos geométricos.
- Liberar recursos de escenas inactivas.
- Eliminar eventos y referencias innecesarias.
- Evitar la duplicación de assets.

**Criterio de aceptación:** No presentar crecimiento sostenido de memoria durante 15 minutos de navegación e interacción repetitiva.

### RNF-004 — Consumo de CPU y GPU
- Utilizar mecanismos de renderizado apropiados.
- Evitar ciclos de procesamiento innecesarios.
- Reducir la carga gráfica durante la inactividad.
- Pausar el procesamiento visual innecesario al ocultar la pestaña.

**Criterio de aceptación:** Demostrar reducción del procesamiento durante reposo y visibilidad oculta.

### RNF-005 — Capacidad de respuesta
- Minimizar el tiempo entre interacción y respuesta visual.
- Evitar que las animaciones bloqueen los controles.
- Evitar retrasos perceptibles ante clics, toques o pulsaciones.

**Criterio de aceptación:** INP objetivo ≤ 200 ms cuando existan mediciones de campo suficientes, complementado con pruebas locales de interacción.

### RNF-006 — Optimización de recursos transferidos
- Minimizar el número de recursos externos.
- Comprimir los archivos multimedia.
- Evitar dependencias innecesarias.
- Aplicar carga diferida a recursos no esenciales.
- Generar figuras mediante código cuando resulte conveniente.

**Criterio de aceptación:** Presupuesto inicial de transferencia de 1 MB para carga inicial esencial, excluyendo música y multimedia diferida.

## 2. Disponibilidad, estabilidad y fiabilidad

### RNF-007 — Estabilidad de ejecución
- Evitar excepciones JavaScript sin gestionar.
- Mantener la aplicación funcional durante periodos prolongados.
- Gestionar cambios repetidos entre escenas.
- Evitar conflictos entre animaciones simultáneas.

**Criterio de aceptación:** Superar 30 minutos de utilización continua sin bloqueos ni errores críticos.

### RNF-008 — Tolerancia a fallos
- Aislar errores entre componentes.
- Gestionar fallos de recursos multimedia.
- Gestionar errores del motor gráfico.
- Mantener contenido profesional disponible ante fallos secundarios.

**Criterio de aceptación:** Conservar navegación y contenido al simular un fallo de audio o escena gráfica.

### RNF-009 — Recuperabilidad
- Permitir restablecer escenas afectadas por errores.
- Recuperar preferencias válidas.
- Restaurar valores predeterminados cuando una configuración esté dañada.
- Mantener una versión estable disponible para restauración.

**Criterio de aceptación:** Demostrar recuperación ante fallos simulados y posibilidad de regresar a una versión estable anterior.

### RNF-010 — Disponibilidad del contenido
- Evitar dependencias de terceros para presentar contenido esencial.
- Utilizar arquitectura compatible con alojamiento estático.
- Mantener accesibles las secciones independientemente del audio.

**Criterio de aceptación:** El contenido principal funciona sin servicios externos adicionales, mientras GitHub Pages y la conexión necesaria estén disponibles. No implica garantía de disponibilidad del 100 %.

## 3. Compatibilidad y accesibilidad

### RNF-011 — Compatibilidad entre navegadores
- Admitir Google Chrome.
- Admitir Microsoft Edge.
- Admitir Mozilla Firefox.
- Admitir Safari.
- Proporcionar alternativas cuando una tecnología gráfica no esté disponible.

**Criterio de aceptación:** Superar las pruebas esenciales en versiones estables de navegadores y plataformas incluidos en la matriz de pruebas.

### RNF-012 — Compatibilidad multidispositivo
- Admitir teléfonos, tablets y computadores.
- Contemplar pantallas grandes y televisores compatibles.
- Admitir pantallas táctiles y navegación por teclado.
- Adaptarse a cambios de orientación.

**Criterio de aceptación:** Superar pruebas visuales y funcionales en resoluciones de referencia (360×800, 768×1024, 1366×768, 1920×1080 y 3840×2160; añadir orientación horizontal). Un emulador no certifica compatibilidad con todos los televisores.

### RNF-013 — Accesibilidad web
- Tomar WCAG 2.2 AA como objetivo.
- Mantener contrastes adecuados.
- Admitir lectores de pantalla.
- Proporcionar navegación mediante teclado.
- Identificar correctamente controles e imágenes relevantes.
- Respetar preferencias de movimiento reducido.

**Criterio de aceptación:** Superar comprobaciones automáticas aplicables y pruebas manuales de accesibilidad, incluyendo teclado.

### RNF-014 — Estabilidad visual
- Evitar desplazamientos inesperados del contenido.
- Reservar espacio para recursos durante su carga.
- Evitar superposiciones entre escenas y componentes.
- Mantener estable la interfaz durante las animaciones.

**Criterio de aceptación:** CLS objetivo ≤ 0,1 y ausencia de solapamientos que impidan utilizar la interfaz.

### RNF-015 — Seguridad y comodidad audiovisual
- Evitar destellos peligrosos.
- Evitar cambios luminosos excesivos.
- No depender exclusivamente de animaciones para comunicar información.
- Permitir silenciar todo el audio.
- Evitar sonidos inesperados a volumen elevado.

**Criterio de aceptación:** Experiencia funcional y comprensible con animaciones decorativas y audio desactivados.

## 4. Seguridad y privacidad

### RNF-016 — Seguridad del código fuente
- Evitar exposición de credenciales.
- Evitar almacenar tokens o claves privadas en el repositorio.
- Validar entradas controladas por el usuario cuando existan.
- Evitar ejecución de contenido no confiable.
- Aplicar prácticas OWASP pertinentes.

**Criterio de aceptación:** No presentar secretos expuestos ni hallazgos críticos o altos sin resolver antes de publicar una versión.

### RNF-017 — Seguridad de dependencias
- Registrar dependencias instaladas.
- Mantener archivo de bloqueo de versiones.
- Revisar vulnerabilidades conocidas.
- Evitar librerías innecesarias o sin mantenimiento cuando existan alternativas.
- Evaluar actualizaciones antes de incorporarlas.

**Criterio de aceptación:** Superar auditorías de dependencias y no publicar vulnerabilidades críticas o altas conocidas sin resolver.

### RNF-018 — Privacidad
- Minimizar recopilación de información del visitante.
- No almacenar información personal innecesaria.
- Almacenar localmente únicamente preferencias necesarias.
- No incorporar seguimiento sin aprobación.
- No publicar información personal del propietario sin autorización.

**Criterio de aceptación:** Documentar información almacenada y verificar que no se transmitan datos personales a servicios no autorizados.

### RNF-019 — Seguridad de comunicaciones
- Utilizar HTTPS en producción.
- Evitar contenido mixto inseguro.
- Gestionar correctamente enlaces externos.
- Utilizar únicamente recursos remotos autorizados.

**Criterio de aceptación:** La versión desplegada funciona mediante HTTPS sin advertencias por contenido mixto inseguro.

## 5. Mantenibilidad, arquitectura y escalabilidad

### RNF-020 — Modularidad
- Separar interfaz, escenas, audio, animaciones y contenido.
- Limitar acoplamiento entre módulos.
- Definir responsabilidades independientes.
- Evitar dependencias circulares.

**Criterio de aceptación:** Un módulo puede modificarse sin cambios innecesarios en módulos no relacionados.

### RNF-021 — Reutilización
- Aplicar DRY y KISS.
- Centralizar lógica compartida.
- Reutilizar componentes, figuras y comportamientos.
- Evitar duplicaciones significativas de código.

**Criterio de aceptación:** Los nuevos personajes se construyen con componentes existentes, sin duplicar lógica central.

### RNF-022 — Escalabilidad
- Permitir nuevas escenas.
- Permitir nuevos personajes.
- Permitir nuevos proyectos y secciones.
- Permitir ampliar capacidades gráficas.
- Evitar dependencia de una cantidad fija de objetos.

**Criterio de aceptación:** Incorporar una escena y un personaje adicional sin reconstruir los motores centrales.

### RNF-023 — Calidad y legibilidad del código
- Aplicar SOLID cuando corresponda.
- Utilizar nombres descriptivos.
- Establecer estándares de tipado.
- Utilizar análisis estático.
- Mantener formato consistente.
- Evitar advertencias injustificadas.

**Criterio de aceptación:** Superar controles de lint, formato, tipado y compilación definidos.

### RNF-024 — Documentación técnica
- Documentar arquitectura.
- Documentar requisitos funcionales y no funcionales.
- Documentar dependencias.
- Documentar decisiones arquitectónicas relevantes.
- Documentar instalación y ejecución.
- Documentar despliegue y mantenimiento.

**Criterio de aceptación:** Otro desarrollador puede instalar, ejecutar y comprender la estructura principal usando la documentación. Los pasos de instalación y despliegue se completarán al implementarse.

### RNF-025 — Portabilidad
- Evitar configuraciones dependientes de un único computador.
- Utilizar rutas relativas cuando corresponda.
- Establecer versiones compatibles de herramientas.
- Permitir reproducir el entorno.
- Mantener compatibilidad con GitHub Pages.

**Criterio de aceptación:** Una copia limpia del repositorio puede instalarse, compilarse y ejecutarse siguiendo la documentación.

## 6. Pruebas y aseguramiento de calidad

### RNF-026 — Testabilidad
- Diseñar componentes que puedan probarse independientemente.
- Implementar pruebas unitarias, integración y extremo a extremo.
- Permitir pruebas de errores y estados alternativos.

**Criterio de aceptación:** Cada RF cuenta con pruebas verificables, automáticas o manuales documentadas.

### RNF-027 — Cobertura de pruebas
- Priorizar el motor geométrico.
- Probar eventos, gestión de estados, interacción y persistencia de preferencias.

**Criterio de aceptación:** Objetivo inicial de cobertura de líneas del 80 % en módulos de lógica central, sin usar cobertura como único indicador.

### RNF-028 — Prevención de regresiones
- Ejecutar pruebas después de cambios.
- Verificar funcionalidades ya aprobadas.
- Realizar pruebas visuales cuando se modifiquen escenas.
- Impedir integración de código que incumpla comprobaciones obligatorias.

**Criterio de aceptación:** Todos los controles obligatorios aplicables aprueban antes de integrar en dev.

### RNF-029 — Trazabilidad
- Identificar cada requisito con código único.
- Asociar ramas y commits.
- Registrar pruebas correspondientes.
- Mantener evidencia de validaciones.
- Documentar el estado de implementación.

**Criterio de aceptación:** Cada requisito es rastreable hasta implementación, pruebas, commits y Pull Request.

## 7. Control de versiones y operaciones

### RNF-030 — Integridad del control de versiones
- Prohibir desarrollo directo en main y dev.
- Desarrollar mediante ramas feature.
- Utilizar Conventional Commits.
- Evitar cambios destructivos no autorizados del historial.
- Integrar mediante Pull Requests.

**Criterio de aceptación:** Cada integración conserva historial verificable y respeta la estrategia de ramas.

### RNF-031 — Integración continua
- Automatizar instalación de dependencias.
- Automatizar pruebas.
- Automatizar análisis estático.
- Automatizar compilación.
- Notificar fallos de validación.

**Criterio de aceptación:** GitHub Actions ejecuta controles establecidos y reporta resultado antes de integración.

### RNF-032 — Despliegue continuo controlado
- Compilar automáticamente versiones aprobadas.
- Desplegar únicamente desde main mediante flujo de producción.
- Mantener proceso reproducible de publicación.
- Conservar posibilidad de restaurar versión anterior.
- No afectar el portafolio existente durante el desarrollo.

**Criterio de aceptación:** Una versión aprobada en main se publica en GitHub Pages sin intervención manual sobre archivos compilados.

### RNF-033 — Licenciamiento de recursos
- Utilizar dependencias con licencias compatibles.
- Utilizar assets propios o autorizados.
- Utilizar música original o debidamente licenciada.
- Documentar créditos y atribuciones.
- Mantener inventario de recursos de terceros.

**Criterio de aceptación:** Todos los recursos incorporados cuentan con licencia o autorización compatible y verificable.

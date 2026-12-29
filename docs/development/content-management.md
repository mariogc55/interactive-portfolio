# Gestión centralizada del contenido

RF-029 mantiene los datos del portafolio en `src/content/`, separados de los componentes React, los estilos y la lógica de interacción. El contenido se compila como datos estáticos locales para conservar la compatibilidad con Vite y GitHub Pages.

## Organización

- `src/content/models.ts`: contratos TypeScript y validación de enlaces externos.
- `src/content/site.ts`: instancia actual del contenido y acceso mediante `getSiteContent()`.
- `src/content/`: futuros módulos de contenido únicamente cuando exista una necesidad concreta; no crear carpetas vacías.

## Modelo de datos

`SiteContent` requiere un identificador, título, descripción, perfil, contacto y colecciones para habilidades, proyectos, formación, experiencia, enlaces y recursos multimedia.

Los registros de colecciones requieren identificadores estables. Los campos específicos restantes son obligatorios cuando el registro existe:

| Modelo              | Campos obligatorios                                                   | Campos opcionales                                                     |
| ------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `PersonalProfile`   | `id`                                                                  | `displayName`, `professionalTitle`, `summary`, `location`, `portrait` |
| `SkillContent`      | `id`, `name`                                                          | `category`, `description`                                             |
| `ProjectContent`    | `id`, `name`, `summary`                                               | `description`, `links`, `media`                                       |
| `EducationContent`  | `id`, `institution`, `program`                                        | `startDate`, `endDate`, `details`                                     |
| `ExperienceContent` | `id`, `organization`, `role`                                          | `startDate`, `endDate`, `details`                                     |
| `ContactContent`    | `id`                                                                  | `email`, `phone`, `location`, `availability`                          |
| `ExternalLink`      | `id`, `label`, `href`, `kind`                                         | —                                                                     |
| `MediaResource`     | `id`, `kind`, `src` y `alt` para imágenes, o `label` para audio/video | —                                                                     |

Las categorías todavía no proporcionadas se representan como colecciones vacías. No se deben rellenar con datos ficticios ni mostrarse como secciones definitivas.

## Actualizar información personal

1. Editar la instancia `profile` en `src/content/site.ts`.
2. Añadir únicamente información proporcionada y autorizada por el propietario.
3. Mantener el identificador `profile` estable.
4. Ejecutar typecheck, lint, formato, pruebas y build.

## Añadir un proyecto

1. Crear un objeto `ProjectContent` con un identificador estable, nombre y resumen reales.
2. Añadirlo a `siteContent.projects`.
3. Incorporar enlaces o recursos solo si están autorizados y tienen atribución/licencia documentada.
4. Usar `https:` para enlaces web; los enlaces de correo deben usar `mailto:` y `kind: 'email'`.
5. Validar enlaces con `isSafeExternalLink` antes de renderizarlos.
6. Añadir pruebas del contenido y actualizar la documentación asociada.

## Política de enlaces y recursos

No insertar HTML desde el contenido ni usar `dangerouslySetInnerHTML`. Los enlaces externos admitidos son HTTPS y correo `mailto:` según su tipo; se rechazan protocolos ejecutables o URL malformadas. Las referencias multimedia son rutas o URL declaradas en datos, con texto alternativo obligatorio para imágenes. No se incorporan servicios externos, CMS, bases de datos ni credenciales.

## Migración futura

El contenido del portafolio anterior debe migrarse de forma explícita, registro por registro, después de revisar autorización, exactitud, privacidad, licencias y formato. No se copia automáticamente ni se recupera información de otros repositorios. Las secciones de perfil, habilidades, proyectos, formación, experiencia y contacto permanecen pendientes mientras sus datos no sean suministrados.

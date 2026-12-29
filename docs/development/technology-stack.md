# Selección tecnológica e inventario previsto

La aplicación será un frontend estático. Las tecnologías se incorporan de forma incremental por requisito; no elegir versiones beta ni imponer las más recientes sin verificar compatibilidad y vulnerabilidades.

## Entorno y producción

| Tecnología                 | Responsabilidad                                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js 24 LTS             | Entorno objetivo de desarrollo y CI; fijar versión exacta soportada antes de RF-001                                                                                           |
| npm                        | Gestión de dependencias; versionar package.json y package-lock.json; npm ci en CI                                                                                             |
| TypeScript                 | Tipado y lógica                                                                                                                                                               |
| React y React DOM          | Presentación y componentes                                                                                                                                                    |
| Vite                       | Desarrollo y compilación estática                                                                                                                                             |
| PixiJS 8.24.0              | Renderizado 2D, contenedores, figuras y adaptador gráfico del RF-002                                                                                                          |
| GSAP                       | Timelines y transformaciones complejas                                                                                                                                        |
| CSS nativo / CSS Modules   | Layout, variables, estilos y transiciones                                                                                                                                     |
| HTML Audio / Web Audio API | Música y efectos                                                                                                                                                              |
| APIs del navegador         | Pointer Events, Intersection Observer, Resize Observer, Page Visibility, Local Storage, Performance, requestAnimationFrame coordinado, prefers-reduced-motion y media queries |
| GitHub Actions / Pages     | CI/CD y alojamiento estático                                                                                                                                                  |
| Dependabot                 | Propuestas de actualización y revisión de dependencias                                                                                                                        |

Dependencias directas de producción instaladas: `react`, `react-dom` y `pixi.js@8.24.0`. `gsap` permanece planificada pero no instalada hasta un requisito posterior.

PixiJS 8.24.0 se seleccionó por ser la release estable actual consultada, compatible con el flujo Vite/TypeScript y con API oficial v8 basada en `Application.init()`. Su licencia es MIT. PixiJS no declara `engines` ni `peerDependencies` adicionales en los metadatos npm consultados; la compatibilidad efectiva se verificó con Node.js 24, TypeScript, Vite y las pruebas E2E Chromium del proyecto.

## Sistema visual inicial

RF-005 centraliza la identidad visual en `src/styles/tokens.css`. Los tokens actuales definen fondo negro absoluto (`#000000`), naranja distintivo (`#FF7900`), texto principal (`#F5F5F5`), texto secundario (`#B8B8B8`), familias tipográficas del sistema, tamaños fluidos, espaciados, anchos, bordes, profundidad y movimiento.

Los fundamentos globales de normalización, foco visible y `prefers-reduced-motion` se mantienen en `src/styles/global.css`. Los estilos de componentes se aíslan con CSS Modules en `src/app/App.module.css` y `src/components/AppShell.module.css`. La composición geométrica de esta fase es decorativa y estática; no implementa todavía el motor, personajes, físicas, partículas ni audio.

Los tokens son la única fuente de colores de la interfaz. Las futuras figuras del motor deberán consumir el token `--color-accent` para conservar la identidad naranja sin duplicar valores.

## Dependencias de desarrollo previstas

- Compilación y tipos: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`.
- Estilo y análisis: `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `prettier`.
- Pruebas: `vitest`, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `@playwright/test`, `@axe-core/playwright`. Instalar únicamente cuando corresponda al requisito.
- Medición: Lighthouse y DevTools; instrumentación local cuando se requiera.

## Alternativas y condiciones de incorporación

| Paquete     | Incorporar únicamente si                                                |
| ----------- | ----------------------------------------------------------------------- |
| matter-js   | Colisiones avanzadas justificadas                                       |
| howler      | Las APIs nativas no satisfacen el audio                                 |
| @gsap/react | Simplifica integración y limpieza comprobadas                           |
| web-vitals  | Requiere medición local adicional; no añadir seguimiento sin aprobación |
| three       | Se aprueba renderizado 3D                                               |

No incorporar inicialmente Redux, router, Tailwind, Bootstrap, Material UI, Phaser, Lottie, backend ni base de datos. No usar una segunda tecnología gráfica para resolver problemas que el motor seleccionado puede satisfacer. Documentar nuevos paquetes y su justificación antes de aprobarlos.

## Seguridad, licencias y reproducibilidad

- Versiones compatibles y exactas resueltas mediante lockfile, incluyendo dependencias transitivas. Usar npm ci para instalación reproducible.
- Auditar vulnerabilidades y revisar licencias antes de incorporar paquetes; no ejecutar npm audit fix --force automáticamente.
- React, Vite, PixiJS, Vitest, ESLint y Prettier se distribuyen habitualmente bajo MIT; TypeScript y Playwright bajo Apache-2.0; GSAP tiene licencia propia sin coste sujeta a condiciones. Comprobar en la versión exacta y conservar los avisos necesarios.
- No se ha elegido la licencia del código propio. No añadir una LICENSE sin decisión del propietario.
- Música, fuentes, imágenes y otros recursos serán originales, propios o debidamente autorizados; registrar origen y licencia.
- No añadir credenciales, rutas personales, configuraciones personales de herramientas ni datos profesionales privados.

## Referencias oficiales de consulta

- [Node.js: releases](https://nodejs.org/en/about/previous-releases)
- [TypeScript](https://www.typescriptlang.org/)
- [React](https://react.dev/)
- [Vite: despliegue estático](https://vite.dev/guide/static-deploy.html)
- [PixiJS: arquitectura](https://pixijs.com/8.x/guides/concepts/architecture)
- [PixiJS: eventos](https://pixijs.com/8.x/guides/components/events)
- [GSAP](https://gsap.com/docs/v3/GSAP/)
- [Licencia de GSAP](https://gsap.com/standard-license)
- [MDN: autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- [npm ci](https://docs.npmjs.com/cli/npm-ci/)
- [Vitest](https://vitest.dev/)
- [Playwright](https://playwright.dev/)

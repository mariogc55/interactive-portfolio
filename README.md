# interactive-portfolio

Portafolio personal interactivo construido con TypeScript, React y una arquitectura modular.

## Requisitos

- Node.js 24 LTS
- npm 11 o posterior

## Instalación

```bash
npm ci
```

## Desarrollo local

```bash
npm run dev
```

Vite mostrará la URL local en la terminal.

## Validaciones

```bash
npm run typecheck
npm run lint
npm run format:check
```

## Pruebas automatizadas

```bash
npm run test
npm run test:watch
npm run test:coverage
npm run test:e2e
```

Las pruebas unitarias y de integración usan Vitest con jsdom y React Testing Library. Las pruebas E2E y de accesibilidad usan Playwright y axe-core contra una previsualización de producción bajo `/interactive-portfolio/`. `test:e2e` compila antes de iniciar el servidor de previsualización. La primera ejecución E2E requiere instalar Chromium con `npx playwright install chromium`; los navegadores se almacenan fuera del repositorio.

## Compilación y previsualización

```bash
npm run build
npm run preview
```

La compilación utiliza la base `/interactive-portfolio/` para la futura publicación como sitio de proyecto en GitHub Pages.

La documentación técnica se encuentra en [`docs/`](./docs/).

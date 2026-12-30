import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173/interactive-portfolio/';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  testIgnore: '**/fixtures/**',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  outputDir: 'test-results',
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'chromium-320x568',
      use: { browserName: 'chromium', viewport: { width: 320, height: 568 } },
    },
    {
      name: 'chromium-390x844',
      use: { browserName: 'chromium', viewport: { width: 390, height: 844 } },
    },
    {
      name: 'chromium-844x390',
      use: { browserName: 'chromium', viewport: { width: 844, height: 390 } },
    },
    {
      name: 'chromium-768x1024',
      use: { browserName: 'chromium', viewport: { width: 768, height: 1024 } },
    },
    {
      name: 'chromium-1024x768',
      use: { browserName: 'chromium', viewport: { width: 1024, height: 768 } },
    },
    {
      name: 'chromium-1366x768',
      use: { browserName: 'chromium', viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'chromium-1440x900',
      use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'chromium-1920x1080',
      use: { browserName: 'chromium', viewport: { width: 1920, height: 1080 } },
    },
    {
      name: 'chromium-2560x1440',
      use: { browserName: 'chromium', viewport: { width: 2560, height: 1440 } },
    },
    {
      name: 'chromium-3840x2160',
      use: { browserName: 'chromium', viewport: { width: 3840, height: 2160 } },
    },
    {
      name: 'chromium-touch-390x844',
      testMatch: '**/responsive.spec.ts',
      use: {
        browserName: 'chromium',
        hasTouch: true,
        isMobile: true,
        viewport: { width: 390, height: 844 },
      },
    },
  ],
});

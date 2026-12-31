import { expect, test } from '@playwright/test';

test('navigates between available sections and preserves browser history', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  await page.getByRole('link', { name: 'Habilidades' }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.getByRole('region', { name: 'Habilidades' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Habilidades' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/interactive-portfolio\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.getByRole('region', { name: 'Habilidades' })).toBeVisible();
});

test('supports direct section links, reloads, and keyboard access', async ({ page }) => {
  await page.goto('./#projects', { waitUntil: 'networkidle' });

  await expect(page.getByRole('region', { name: 'Proyectos' })).toBeVisible();
  await expect(page.getByTestId('geometric-fallback')).toHaveCSS('opacity', '0');
  await expect(page.getByRole('link', { name: 'Proyectos' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('region', { name: 'Proyectos' })).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido principal' })).toBeFocused();
});

test('synchronizes active section and scene with manual scroll without adding history entries', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'chromium-320x568',
    'Scroll synchronization runs on a scrollable reference viewport.',
  );
  await page.goto('./', { waitUntil: 'networkidle' });
  const initialHistoryLength = await page.evaluate(() => history.length);

  await page.waitForTimeout(900);
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await expect(page.getByRole('link', { name: 'Proyectos' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByTestId('geometric-scene').locator('canvas')).toHaveCount(0);
  expect(await page.evaluate(() => history.length)).toBe(initialHistoryLength);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.waitForTimeout(300);
  await expect(page.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveURL(/#home$/);
  await expect(page.getByTestId('geometric-scene').locator('canvas')).toHaveCount(1);
});

test('does not flash the geometric fallback during a smooth transition away from Home', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'chromium-390x844',
    'Transient fallback sampling runs on one reference viewport.',
  );
  await page.goto('./#home', { waitUntil: 'networkidle' });
  await expect(page.getByTestId('geometric-scene').locator('canvas')).toHaveCount(1);

  const opacities = await page.evaluate(async () => {
    const profile = document.getElementById('profile');
    const fallback = document.querySelector<HTMLElement>('[data-testid="geometric-fallback"]');
    if (!profile || !fallback) return [];
    window.scrollTo({ top: profile.offsetTop, behavior: 'smooth' });
    const samples: string[] = [];
    for (let index = 0; index < 120; index += 1) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      samples.push(getComputedStyle(fallback).opacity);
    }
    return samples;
  });

  expect(opacities.length).toBe(120);
  expect(opacities.every((opacity) => opacity === '0')).toBe(true);
  await expect(page).toHaveURL(/#profile$/);
});

test('animates a brief scene entrance and restores the base transform', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-390x844', 'Transition sampling runs once.');
  await page.goto('./#home', { waitUntil: 'networkidle' });
  await expect(page.getByTestId('geometric-scene').locator('canvas')).toHaveCount(1);
  await page.getByRole('link', { name: 'Perfil' }).click();

  const values = await page.evaluate(async () => {
    const section = document.getElementById('profile');
    const samples: string[] = [];
    for (let index = 0; index < 20; index += 1) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      samples.push(section?.style.getPropertyValue('--scene-transition-y') ?? '');
    }
    return samples;
  });

  expect(values.some((value) => value !== '' && value !== '0px')).toBe(true);
  await expect(page).toHaveURL(/#profile$/);
  await expect
    .poll(() =>
      page
        .locator('#profile')
        .evaluate((element) => element.style.getPropertyValue('--scene-transition-y')),
    )
    .toBe('0px');
});

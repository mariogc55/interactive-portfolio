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

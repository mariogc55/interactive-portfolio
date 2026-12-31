import { expect, test } from '@playwright/test';

test('keeps the application mounted after prolonged activity lifecycle', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-320x568', 'Long regression runs once.');
  test.setTimeout(75_000);
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));

  await page.goto('./', { waitUntil: 'networkidle' });
  await page.waitForTimeout(60_000);

  expect(pageErrors).toEqual([]);
  await expect(page.locator('#root')).not.toBeEmpty();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Interactive Portfolio');
  await expect(page.getByTestId('geometric-scene')).toHaveAttribute(
    'data-animation-state',
    'playing',
  );
  await expect(page.getByTestId('geometric-scene').locator('canvas')).toHaveCount(1);
});

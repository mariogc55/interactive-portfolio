import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('has no detectable accessibility violations on the current page', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});

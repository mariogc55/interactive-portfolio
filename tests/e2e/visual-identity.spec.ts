import { expect, test } from '@playwright/test';

test('applies the visual identity without horizontal overflow', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const visualState = await page.evaluate(() => {
    const rootStyles = getComputedStyle(document.documentElement);
    const bodyStyles = getComputedStyle(document.body);

    return {
      backgroundColor: bodyStyles.backgroundColor,
      accentColor: rootStyles.getPropertyValue('--color-accent').trim(),
      reducedMotionDuration: rootStyles.getPropertyValue('--motion-duration').trim(),
      hasHorizontalOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

  expect(visualState.backgroundColor).toBe('rgb(0, 0, 0)');
  expect(visualState.accentColor).toBe('#ff7900');
  expect(visualState.hasHorizontalOverflow).toBe(false);
  const canvasCount = await page.locator('canvas').count();
  expect(canvasCount).toBeLessThanOrEqual(1);
  if (canvasCount === 1) {
    const canvasBox = await page.locator('canvas').boundingBox();
    expect(canvasBox?.width).toBeGreaterThan(0);
    expect(canvasBox?.height).toBeGreaterThan(0);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(245, 245, 245)');
  await expect(page.getByText('Portafolio interactivo personal.')).toHaveCSS(
    'color',
    'rgb(184, 184, 184)',
  );
});

test('honors the reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'networkidle' });

  const motionDuration = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--motion-duration').trim(),
  );

  expect(motionDuration).toBe('0s');
});

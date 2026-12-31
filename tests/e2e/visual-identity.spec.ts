import { expect, test, type Page } from '@playwright/test';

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
  const scene = page.getByTestId('geometric-scene');
  const canvas = scene.locator('canvas');
  const canvasCount = await canvas.count();
  expect(canvasCount).toBeLessThanOrEqual(1);
  if (canvasCount === 1) {
    const canvasBox = await canvas.boundingBox();
    const sceneBox = await scene.boundingBox();
    const canvasMetrics = await canvas.evaluate((canvas) => ({
      width: canvas.width,
      height: canvas.height,
      clientWidth: canvas.clientWidth,
      clientHeight: canvas.clientHeight,
    }));
    expect(canvasBox?.width).toBeGreaterThan(0);
    expect(canvasBox?.height).toBeGreaterThan(0);
    expect(sceneBox).not.toBeNull();
    expect(canvasBox?.x).toBeGreaterThanOrEqual((sceneBox?.x ?? 0) - 1);
    expect(canvasBox?.y).toBeGreaterThanOrEqual((sceneBox?.y ?? 0) - 1);
    expect((canvasBox?.x ?? 0) + (canvasBox?.width ?? 0)).toBeLessThanOrEqual(
      (sceneBox?.x ?? 0) + (sceneBox?.width ?? 0) + 1,
    );
    expect((canvasBox?.y ?? 0) + (canvasBox?.height ?? 0)).toBeLessThanOrEqual(
      (sceneBox?.y ?? 0) + (sceneBox?.height ?? 0) + 1,
    );
    expect(canvasMetrics.width).toBeGreaterThanOrEqual(canvasMetrics.clientWidth - 1);
    expect(canvasMetrics.height).toBeGreaterThanOrEqual(canvasMetrics.clientHeight - 1);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(245, 245, 245)');
  await expect(
    page.getByTestId('hero-content').getByText(/Estudiante de Ingeniería de Sistemas/),
  ).toHaveCSS('color', 'rgb(184, 184, 184)');
});

test('resizes the graphical surface with its container', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  await page.setViewportSize({ width: 600, height: 700 });
  await expect(page.getByTestId('geometric-scene')).toBeVisible();
  const compactCanvas = await page.getByTestId('geometric-scene').locator('canvas').boundingBox();
  const compactScene = await page.getByTestId('geometric-scene').boundingBox();

  await page.setViewportSize({ width: 1000, height: 700 });
  const wideCanvas = await page.getByTestId('geometric-scene').locator('canvas').boundingBox();
  const wideScene = await page.getByTestId('geometric-scene').boundingBox();

  expect(compactCanvas?.width).toBeCloseTo(compactScene?.width ?? 0, 0);
  expect(wideCanvas?.width).toBeCloseTo(wideScene?.width ?? 0, 0);
  expect(wideCanvas?.width).toBeGreaterThan(compactCanvas?.width ?? 0);
});

test('honors the reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'networkidle' });

  const motionDuration = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--motion-duration').trim(),
  );

  expect(motionDuration).toBe('0s');
});

test('keeps real PixiJS animation active across multiple cycles', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await expect(scene).toHaveAttribute('data-animation-state', 'playing');
  await page.waitForTimeout(5100);
  const firstCycle = await canvasChecksum(page);
  await expect(scene).toHaveAttribute('data-animation-state', 'playing');
  await page.waitForTimeout(5200);
  const secondCycle = await canvasChecksum(page);
  expect(secondCycle).not.toBe(firstCycle);
});

test('applies a valid adaptive graphics profile to the real renderer', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await expect(scene).toHaveAttribute('data-quality-profile', /^(high|medium|reduced)$/);
  const metrics = await scene.locator('canvas').evaluate((canvas) => ({
    width: canvas.width,
    height: canvas.height,
    clientWidth: canvas.clientWidth,
    clientHeight: canvas.clientHeight,
  }));
  expect(metrics.width).toBeGreaterThan(0);
  expect(metrics.height).toBeGreaterThan(0);
  expect(metrics.clientWidth).toBeGreaterThan(0);
  expect(metrics.clientHeight).toBeGreaterThan(0);
});

test('emits and expires a bounded particle burst on intentional click', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  const scene = page.getByTestId('geometric-scene');
  await scene.click({ position: { x: 140, y: 160 } });
  await expect(scene).toHaveAttribute('data-particle-active-count', /[1-9]/);
  await page.waitForTimeout(800);
  await expect(scene).toHaveAttribute('data-particle-active-count', '0');
});

async function canvasChecksum(page: Page): Promise<number> {
  const image = await page
    .getByTestId('geometric-scene')
    .locator('canvas')
    .screenshot({ animations: 'disabled' });
  let total = 0;
  for (let index = 0; index < image.length; index += 1) {
    total = (total + image[index] * (index + 1)) % 1_000_000_007;
  }
  return total;
}

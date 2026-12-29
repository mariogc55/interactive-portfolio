import { expect, test, type Page } from '@playwright/test';

test('responds to mouse movement and resets when leaving the interactive area', async ({
  page,
}) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await expect(scene.locator('button')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pausar animación geométrica' })).toBeVisible();
  await scene.scrollIntoViewIfNeeded();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox).not.toBeNull();
  if (!sceneBox) {
    return;
  }

  const hit = await page.evaluate(
    ({ x, y }) => {
      const element = document.elementFromPoint(x, y);
      return { testId: element?.getAttribute('data-testid'), tagName: element?.tagName };
    },
    { x: sceneBox.x + sceneBox.width * 0.25, y: sceneBox.y + sceneBox.height * 0.5 },
  );
  expect(hit.testId).toBe('geometric-scene');

  await scene.hover({ position: { x: sceneBox.width * 0.25, y: sceneBox.height * 0.5 } });
  await page.mouse.move(sceneBox.x + sceneBox.width * 0.75, sceneBox.y + sceneBox.height * 0.5);
  await expect(scene).toHaveAttribute('data-cursor-state', 'moving');

  await page.mouse.move(sceneBox.x - 10, sceneBox.y - 10);
  await expect(scene).toHaveAttribute('data-cursor-state', 'idle');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('does not activate cursor decoration under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await scene.scrollIntoViewIfNeeded();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox).not.toBeNull();
  if (sceneBox) {
    await page.mouse.move(sceneBox.x + sceneBox.width * 0.75, sceneBox.y + sceneBox.height * 0.5);
  }
  await expect(scene).not.toHaveAttribute('data-cursor-state', 'moving');
});

test('keeps cursor response after multiple cycles and supports pausing automatic rotation', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-320x568', 'Long regression runs once.');
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await scene.scrollIntoViewIfNeeded();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox).not.toBeNull();
  if (!sceneBox) {
    return;
  }

  await page.waitForTimeout(12_000);
  await scene.hover({ position: { x: sceneBox.width * 0.2, y: sceneBox.height * 0.5 } });
  await page.mouse.move(sceneBox.x + sceneBox.width * 0.8, sceneBox.y + sceneBox.height * 0.5);
  const afterCycles = await sceneChecksum(page, sceneBox);
  await expect(scene).toHaveAttribute('data-cursor-state', 'moving');

  const pauseButton = page.getByRole('button', { name: 'Pausar animación geométrica' });
  await pauseButton.click();
  await expect(page.getByRole('button', { name: 'Reanudar animación geométrica' })).toBeVisible();
  await expect(scene).toHaveAttribute('data-animation-state', 'paused');
  const pausedBeforeCursor = await sceneChecksum(page, sceneBox);
  await page.waitForTimeout(700);
  expect(await sceneChecksum(page, sceneBox)).toBe(pausedBeforeCursor);

  await scene.hover({ position: { x: sceneBox.width * 0.2, y: sceneBox.height * 0.3 } });
  await page.mouse.move(sceneBox.x + sceneBox.width * 0.3, sceneBox.y + sceneBox.height * 0.35);
  await expect(scene).toHaveAttribute('data-cursor-state', 'moving');
  expect(await sceneChecksum(page, sceneBox)).not.toBe(pausedBeforeCursor);
  expect(await sceneChecksum(page, sceneBox)).not.toBe(afterCycles);

  await page.getByRole('button', { name: 'Reanudar animación geométrica' }).click();
  await expect(page.getByRole('button', { name: 'Pausar animación geométrica' })).toBeVisible();
  await page.waitForTimeout(700);
  expect(await sceneChecksum(page, sceneBox)).not.toBe(pausedBeforeCursor);
});

async function sceneChecksum(
  page: Page,
  box: { x: number; y: number; width: number; height: number },
): Promise<number> {
  const image = await page.screenshot({ clip: box, animations: 'disabled' });
  let total = 0;
  for (let index = 0; index < image.length; index += 1) {
    total = (total + image[index] * (index + 1)) % 1_000_000_007;
  }
  return total;
}

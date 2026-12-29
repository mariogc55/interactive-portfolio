import { expect, test } from '@playwright/test';

test('responds to mouse movement and resets when leaving the interactive area', async ({
  page,
}) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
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

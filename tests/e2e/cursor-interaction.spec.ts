import { expect, test, type Page } from '@playwright/test';

test('responds to mouse movement and resets when leaving the interactive area', async ({
  page,
}) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await expect(scene.locator('button')).toHaveCount(0);
  await scene.scrollIntoViewIfNeeded();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox).not.toBeNull();
  if (!sceneBox) return;

  await expect(page.getByRole('navigation')).toBeVisible();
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

test('keeps the header free of animation playback controls', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  await expect(page.getByRole('button', { name: 'Activar sonido' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Activar sonido' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(4);
  await expect(page.getByRole('navigation')).toContainText('Inicio');
  await expect(page.getByRole('navigation')).toContainText('Perfil');
  await expect(page.getByRole('navigation')).toContainText('Habilidades');
  await expect(page.getByRole('navigation')).toContainText('Proyectos');
});

test('keeps cursor response after multiple cycles', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-320x568', 'Long regression runs once.');
  await page.goto('./', { waitUntil: 'networkidle' });

  const scene = page.getByTestId('geometric-scene');
  await scene.scrollIntoViewIfNeeded();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox).not.toBeNull();
  if (!sceneBox) return;

  await page.waitForTimeout(12_000);
  await scene.hover({ position: { x: sceneBox.width * 0.2, y: sceneBox.height * 0.5 } });
  await page.mouse.move(sceneBox.x + sceneBox.width * 0.8, sceneBox.y + sceneBox.height * 0.5);
  const afterCycles = await sceneChecksum(page, sceneBox);
  await expect(scene).toHaveAttribute('data-cursor-state', 'moving');
  await page.waitForTimeout(700);
  expect(await sceneChecksum(page, sceneBox)).not.toBe(afterCycles);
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

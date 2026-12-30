import { expect, test } from '@playwright/test';

test('activates and silences audio only through the accessible header control', async ({
  page,
}) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const audioButton = page.getByRole('button', { name: 'Activar sonido' });
  await expect(audioButton).toHaveAttribute('aria-pressed', 'false');

  await audioButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Silenciar sonido' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  const scene = page.getByTestId('geometric-scene');
  await scene.scrollIntoViewIfNeeded();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox).not.toBeNull();
  if (sceneBox)
    await page.mouse.click(sceneBox.x + sceneBox.width / 2, sceneBox.y + sceneBox.height / 2);

  const muteButton = page.getByRole('button', { name: 'Silenciar sonido' });
  await muteButton.click();
  await expect(page.getByRole('button', { name: 'Activar sonido' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

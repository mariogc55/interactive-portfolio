import { expect, test } from '@playwright/test';

test('integrates a reactive geometric character in Profile', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  const character = page.getByRole('img', { name: /Personaje geométrico interactivo/ });
  await character.scrollIntoViewIfNeeded();
  await expect(character).toBeVisible();

  await character.hover();
  await character.click();
  await expect(character).toHaveAttribute('data-reaction-state', /salute|curiosity/);

  await character.focus();
  await page.keyboard.press('Enter');
  await expect(character).toHaveAttribute('data-reaction-state', /curiosity|salute/);
});

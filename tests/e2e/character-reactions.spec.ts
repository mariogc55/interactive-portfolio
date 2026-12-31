import { expect, test } from '@playwright/test';

test('integrates a reactive geometric character in Profile', async ({ page }, testInfo) => {
  await page.goto('./#profile', { waitUntil: 'networkidle' });
  const character = page.getByRole('img', { name: /Personaje geométrico interactivo/ });
  const profile = page.getByRole('region', { name: 'Perfil' });
  const skills = page.getByRole('region', { name: 'Habilidades' });
  await expect(profile).toContainText('Áreas de interés');
  await expect(profile).toContainText('Inteligencia artificial');
  await character.scrollIntoViewIfNeeded();
  await expect(character).toBeVisible();
  await expect(character.locator('canvas')).toHaveCount(1);
  await expect(character).toHaveAttribute('data-autonomy-state', 'rest');
  await expect(character).toHaveAttribute('data-autonomy-state', 'explore', { timeout: 3_500 });

  const geometry = await profile.evaluate((profileElement) => {
    const characterElement = profileElement.querySelector('[role="img"]');
    const skillsElement = document.getElementById('skills');
    const profileRect = profileElement.getBoundingClientRect();
    const characterRect = characterElement?.getBoundingClientRect();
    const skillsRect = skillsElement?.getBoundingClientRect();
    return {
      contained:
        Boolean(characterRect) &&
        characterRect!.top >= profileRect.top &&
        characterRect!.bottom <= profileRect.bottom &&
        characterRect!.left >= profileRect.left &&
        characterRect!.right <= profileRect.right,
      separated: Boolean(characterRect && skillsRect && characterRect.bottom <= skillsRect.top),
    };
  });
  expect(geometry.contained).toBe(true);
  expect(geometry.separated).toBe(true);

  await character.hover();
  const characterBox = await character.boundingBox();
  expect(characterBox).not.toBeNull();
  if (!characterBox) return;
  await page.mouse.move(
    characterBox.x + characterBox.width * 0.9,
    characterBox.y + characterBox.height * 0.2,
  );
  await page.waitForTimeout(250);
  if (testInfo.project.name === 'chromium-320x568') {
    const before = await character.screenshot({ animations: 'disabled' });
    await page.mouse.move(
      characterBox.x + characterBox.width * 0.1,
      characterBox.y + characterBox.height * 0.8,
    );
    await page.waitForTimeout(250);
    const after = await character.screenshot({ animations: 'disabled' });
    expect(Buffer.compare(before, after)).not.toBe(0);
  }

  await character.click();
  await expect(character).toHaveAttribute('data-reaction-state', /salute|curiosity/);
  await expect(character).toHaveAttribute('data-autonomy-state', 'rest');

  await character.focus();
  await page.keyboard.press('Enter');
  await expect(character).toHaveAttribute('data-reaction-state', /curiosity|salute/);

  await page.getByRole('link', { name: 'Habilidades' }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(skills).toBeVisible();
  await page.getByRole('link', { name: 'Perfil' }).click();
  await expect(page).toHaveURL(/#profile$/);
  await expect(profile).toBeVisible();
});

test('keeps mouse focus quiet and keyboard focus visible', async ({ page }) => {
  await page.goto('./#profile', { waitUntil: 'networkidle' });
  const character = page.getByRole('img', { name: /Personaje geométrico interactivo/ });
  await character.scrollIntoViewIfNeeded();

  await character.click();
  const mouseFocus = await character.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      focusVisible: element.matches(':focus-visible'),
      outlineStyle: styles.outlineStyle,
      boxShadow: styles.boxShadow,
    };
  });
  expect(mouseFocus.focusVisible).toBe(false);
  expect(mouseFocus.outlineStyle).toBe('none');
  expect(mouseFocus.boxShadow).toBe('none');

  await page.getByRole('link', { name: 'Inicio' }).focus();
  for (let index = 0; index < 6; index += 1) {
    await page.keyboard.press('Tab');
    if (await character.evaluate((element) => document.activeElement === element)) break;
  }
  await expect(character).toBeFocused();
  await expect
    .poll(() => character.evaluate((element) => element.matches(':focus-visible')))
    .toBe(true);
});

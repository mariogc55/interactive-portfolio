import { expect, test } from '@playwright/test';

test('organizes every registered skill and supports keyboard category selection', async ({
  page,
}) => {
  await page.goto('./#skills', { waitUntil: 'networkidle' });

  const skills = page.getByTestId('skills-section');
  await expect(skills).toBeVisible();
  await expect(skills.getByTestId('skill-category-card')).toHaveCount(5);
  await expect(skills).toContainText('Python');
  await expect(skills).toContainText('PostgreSQL');
  await expect(skills).toContainText('Retrieval-Augmented Generation (RAG)');

  const frameworks = skills.getByRole('button', { name: /Frameworks y herramientas/ });
  await frameworks.focus();
  await page.keyboard.press('Enter');
  await expect(frameworks).toHaveAttribute('aria-pressed', 'true');
  await expect(skills.getByTestId('active-skill-category')).toContainText(
    'Frameworks y herramientas',
  );
  await expect(page.getByRole('link', { name: 'Perfil' })).toBeVisible();
});

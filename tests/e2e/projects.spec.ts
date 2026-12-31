import { expect, test } from '@playwright/test';

test('presents projects, filters by category and expands verified details', async ({ page }) => {
  await page.goto('./#projects', { waitUntil: 'networkidle' });

  const projects = page.getByTestId('projects-section');
  await expect(projects).toBeVisible();
  await expect(projects.getByTestId('project-card')).toHaveCount(6);
  await expect(projects.getByText('Inventory Taker', { exact: true })).toBeVisible();
  await expect(projects.getByText('Jetpack Compose', { exact: true })).toBeVisible();

  await projects.getByRole('button', { name: 'Inteligencia artificial' }).click();
  await expect(projects.getByTestId('project-card')).toHaveCount(2);
  await expect(projects.getByText('RAG modelo en español', { exact: true })).toBeVisible();
  await expect(projects.getByText('TeamTrack', { exact: true })).toHaveCount(0);

  const details = projects.getByRole('button', { name: 'Ver detalles' }).first();
  await details.focus();
  await page.keyboard.press('Enter');
  await expect(projects.getByRole('button', { name: 'Ocultar detalles' })).toBeVisible();
  await expect(projects.getByText('Propósito', { exact: true })).toBeVisible();

  await projects.getByRole('button', { name: 'Todos los proyectos' }).click();
  await expect(projects.getByTestId('project-card')).toHaveCount(6);
  const inventoryCard = projects.getByTestId('project-card').filter({ hasText: 'Inventory Taker' });
  await inventoryCard.getByRole('button', { name: 'Ver detalles' }).click();
  await expect(
    projects.getByRole('link', { name: 'Repositorio de Inventory Taker' }),
  ).toHaveAttribute('href', 'https://github.com/mariogc55/inventory-taker');
});

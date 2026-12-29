import { expect, test } from '@playwright/test';

test('keeps essential content and navigation usable at the viewport size', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const layoutState = await page.evaluate(() => {
    const documentElement = document.documentElement;
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const heading = document.querySelector('h1')?.getBoundingClientRect();
    const main = document.querySelector('main')?.getBoundingClientRect();

    return {
      viewport,
      hasHorizontalOverflow: documentElement.scrollWidth > documentElement.clientWidth,
      headingWithinViewport: Boolean(
        heading && heading.right <= viewport.width && heading.left >= 0,
      ),
      mainWithinViewport: Boolean(main && main.width <= viewport.width),
    };
  });

  expect(layoutState.hasHorizontalOverflow).toBe(false);
  expect(layoutState.headingWithinViewport).toBe(true);
  expect(layoutState.mainWithinViewport).toBe(true);
  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Interactive Portfolio', level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Proyectos' })).toBeVisible();
});

test('reflows project content in landscape and supports touch-capable contexts', async ({
  page,
}) => {
  await page.goto('./#projects', { waitUntil: 'networkidle' });

  const projectCards = page.locator('article');
  await expect(projectCards.first()).toBeVisible();

  const cardsFitViewport = await projectCards.evaluateAll((cards) =>
    cards.every(
      (card) => card.getBoundingClientRect().right <= document.documentElement.clientWidth,
    ),
  );

  expect(cardsFitViewport).toBe(true);
  await page.getByRole('link', { name: 'Inicio' }).click();
  await expect(page).toHaveURL(/\/interactive-portfolio\/#home$/);
});

test('separates hero content and graphics without overlap', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });

  const heroContent = await page.getByTestId('hero-content').boundingBox();
  const graphicColumn = await page.getByTestId('hero-visual-column').boundingBox();

  expect(heroContent).not.toBeNull();
  expect(graphicColumn).not.toBeNull();

  const isSideBySide = (graphicColumn?.x ?? 0) >= (heroContent?.x ?? 0) + (heroContent?.width ?? 0);
  if (isSideBySide) {
    expect(
      (graphicColumn?.x ?? 0) - ((heroContent?.x ?? 0) + (heroContent?.width ?? 0)),
    ).toBeGreaterThanOrEqual(24);
  } else {
    expect(graphicColumn?.y).toBeGreaterThanOrEqual(
      (heroContent?.y ?? 0) + (heroContent?.height ?? 0) - 1,
    );
  }
});

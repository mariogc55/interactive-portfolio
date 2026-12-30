import { expect, test } from '@playwright/test';

type FixtureSnapshot = {
  canvasCount: number;
  firstArmBefore: number;
  firstArmAfter: { transform: { rotation: number }; pivot: { x: number; y: number } };
  secondArmAfter: { transform: { rotation: number } };
  behavior: { stateId: string; status: string; elapsedMs: number };
  tracking: { targetAcquired: boolean; targetAvailable: boolean; distance: number };
  firstOrder: string[];
  firstBodyX: number;
  secondBodyX: number;
};

type FixtureHandle = {
  first: { destroy: () => void };
  second: { destroy: () => void };
  behavior: { destroy: () => void };
  tracking: { destroy: () => void };
  renderer: { destroy: () => void };
  snapshot: () => FixtureSnapshot;
};

test('renders two independent RF-011 characters with real PixiJS', async ({ page }) => {
  await page.goto('tests/fixtures/character-fixture.html');
  await page.waitForFunction(() =>
    Boolean((window as Window & { rf011Fixture?: FixtureHandle }).rf011Fixture),
  );

  const state = await page.evaluate(() =>
    (window as Window & { rf011Fixture: FixtureHandle }).rf011Fixture.snapshot(),
  );
  expect(state.canvasCount).toBe(1);
  expect(state.firstArmAfter.transform.rotation).toBeCloseTo(0.65);
  expect(state.secondArmAfter.transform.rotation).toBeCloseTo(state.firstArmBefore);
  expect(state.behavior).toMatchObject({ stateId: 'moving', status: 'running', elapsedMs: 300 });
  expect(state.tracking).toMatchObject({ targetAcquired: true, targetAvailable: true });
  expect(state.tracking.distance).toBeCloseTo(80, 4);
  expect(state.firstArmAfter.pivot).toEqual({ x: 35, y: 0 });
  expect(state.firstOrder).toEqual([
    'rf011-first:part:body:geometry:body-geometry',
    'rf011-first:part:eye',
    'rf011-first:part:arm',
  ]);
  expect(state.firstBodyX).toBe(150);
  expect(state.secondBodyX).toBe(480);

  await page.screenshot({ path: 'test-results/rf011-character-rendered.png', fullPage: true });

  await page.evaluate(() => {
    const fixture = (window as Window & { rf011Fixture: FixtureHandle }).rf011Fixture;
    fixture.first.destroy();
    fixture.second.destroy();
    fixture.behavior.destroy();
    fixture.tracking.destroy();
    fixture.renderer.destroy();
  });
  expect(await page.locator('canvas').count()).toBe(0);
});

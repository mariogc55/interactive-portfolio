import { expect, test } from '@playwright/test';

type AudioFixture = {
  state: { supported: boolean; contextState: string; started: boolean; finished: boolean };
  manager: { destroy: () => void };
};

test('unlocks and plays a real Web Audio buffer through the isolated fixture', async ({ page }) => {
  await page.goto('tests/fixtures/audio-fixture.html');
  await page.locator('#unlock-audio').click();
  await page.waitForFunction(() =>
    Boolean((window as Window & { rf004Fixture?: AudioFixture }).rf004Fixture),
  );
  await page.waitForFunction(
    () => (window as Window & { rf004Fixture: AudioFixture }).rf004Fixture.state.finished,
  );

  const state = await page.evaluate(
    () => (window as Window & { rf004Fixture: AudioFixture }).rf004Fixture.state,
  );
  expect(state.supported).toBe(true);
  expect(state.started).toBe(true);
  expect(state.finished).toBe(true);
  expect(['running', 'suspended']).toContain(state.contextState);

  await page.evaluate(() => {
    const fixture = (window as Window & { rf004Fixture: AudioFixture }).rf004Fixture;
    fixture.manager.destroy();
  });
});

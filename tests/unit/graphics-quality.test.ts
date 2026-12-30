import { describe, expect, it } from 'vitest';
import { GraphicsQualityManager } from '../../src/core/graphics-quality/graphics-quality-manager';
import type { GraphicsQualityEventMap } from '../../src/core/graphics-quality/graphics-quality-types';

describe('GraphicsQualityManager', () => {
  it('selects the high profile by default and ignores invalid samples', () => {
    const manager = new GraphicsQualityManager<GraphicsQualityEventMap>({
      initialProfile: 'high',
      dpr: 2,
      minimumSamples: 2,
    });
    manager.setSceneAvailable(true);
    manager.recordFrame(Number.NaN);
    manager.recordFrame(0);

    expect(manager.currentProfile.id).toBe('high');
    expect(manager.currentState.sampleCount).toBe(0);
  });

  it('degrades and recovers with hysteresis and cooldown', () => {
    let now = 0;
    const manager = new GraphicsQualityManager<GraphicsQualityEventMap>({
      initialProfile: 'high',
      minimumSamples: 3,
      degradeFrameMs: 30,
      recoverFrameMs: 15,
      cooldownMs: 100,
      now: () => now,
    });
    manager.setSceneAvailable(true);

    manager.recordFrame(40);
    manager.recordFrame(40);
    manager.recordFrame(40);
    expect(manager.currentProfile.id).toBe('medium');

    now = 100;
    manager.recordFrame(40);
    expect(manager.currentProfile.id).toBe('medium');

    now = 200;
    manager.recordFrame(10);
    manager.recordFrame(10);
    expect(manager.currentProfile.id).toBe('medium');

    now = 300;
    manager.recordFrame(10);
    expect(manager.currentProfile.id).toBe('high');
  });

  it('recovers a higher profile with a stable 60 Hz interval', () => {
    const now = 0;
    const manager = new GraphicsQualityManager<GraphicsQualityEventMap>({
      initialProfile: 'medium',
      minimumSamples: 3,
      cooldownMs: 0,
      now: () => now,
    });
    manager.setSceneAvailable(true);

    manager.recordFrame(16.67);
    manager.recordFrame(16.67);
    manager.recordFrame(16.67);

    expect(manager.currentProfile.id).toBe('high');
  });

  it('does not sample while the page is hidden or the scene is unavailable', () => {
    const manager = new GraphicsQualityManager<GraphicsQualityEventMap>({
      initialProfile: 'high',
      minimumSamples: 1,
    });

    manager.recordFrame(50);
    expect(manager.currentState.sampleCount).toBe(0);
    manager.setSceneAvailable(true);
    manager.setPageVisible(false);
    manager.recordFrame(50);
    expect(manager.currentState.sampleCount).toBe(0);
    manager.setPageVisible(true);
    manager.recordFrame(16);
    expect(manager.currentState.sampleCount).toBe(1);
  });
});

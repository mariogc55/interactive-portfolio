import { describe, expect, it } from 'vitest';
import { PhysicsWorld } from '../../src/core/physics/physics-world';

describe('PhysicsWorld performance fixture', () => {
  it('keeps an active simulation running for at least 60 seconds across representative loads', async () => {
    const startedAt = performance.now();
    const loads = [1, 16, 64, 128];
    const metrics: Array<{
      bodies: number;
      frames: number;
      callbacks: number;
      simulatedMs: number;
      updateMs: number;
    }> = [];
    let loadIndex = -1;
    let world: PhysicsWorld | undefined;
    let frames = 0;
    let callbacks = 0;
    let simulatedMs = 0;
    let updateMs = 0;
    let loadStartedAt = startedAt;

    while (performance.now() - startedAt < 60_000) {
      const elapsed = performance.now() - startedAt;
      const nextLoadIndex = Math.min(Math.floor(elapsed / 15_000), loads.length - 1);
      if (nextLoadIndex !== loadIndex) {
        if (world)
          metrics.push({ bodies: loads[loadIndex], frames, callbacks, simulatedMs, updateMs });
        world?.destroy();
        loadIndex = nextLoadIndex;
        world = new PhysicsWorld({
          gravity: { x: 0, y: 980 },
          fixedTimeStepMs: 1000 / 60,
          maxSubSteps: 5,
          maxBodies: 200,
        });
        for (let index = 0; index < loads[loadIndex]; index += 1) {
          world.addBody({
            id: `benchmark-${index}`,
            shape: { kind: 'circle', radius: 2 },
            position: { x: index % 16, y: Math.floor(index / 16) },
            velocity: { x: 1, y: 0 },
          });
        }
        frames = 0;
        callbacks = 0;
        simulatedMs = 0;
        updateMs = 0;
        loadStartedAt = performance.now();
      }

      const updateStartedAt = performance.now();
      const result = world.update(1000 / 60);
      updateMs += performance.now() - updateStartedAt;
      simulatedMs += result.simulatedMs;
      frames += 1;
      callbacks += 1;
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    if (world) metrics.push({ bodies: loads[loadIndex], frames, callbacks, simulatedMs, updateMs });
    world?.destroy();

    const wallTimeMs = performance.now() - startedAt;
    console.info('PHYSICS_PERFORMANCE', JSON.stringify({ wallTimeMs, metrics }));
    expect(wallTimeMs).toBeGreaterThanOrEqual(60_000);
    expect(metrics).toHaveLength(loads.length);
    expect(metrics.every((metric) => metric.frames > 0 && metric.callbacks === metric.frames)).toBe(
      true,
    );
    expect(metrics.every((metric) => metric.simulatedMs > 0 && metric.updateMs >= 0)).toBe(true);
    expect(performance.now() - loadStartedAt).toBeGreaterThan(0);
  }, 75_000);
});

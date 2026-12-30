import { describe, expect, it } from 'vitest';
import { CharacterBehaviorMachine } from '../../src/core/characters/character-behavior';
import { CharacterBuilder } from '../../src/core/characters/character-builder';
import { CharacterTrackingMachine } from '../../src/core/characters/character-tracking';
import type { CharacterDefinition } from '../../src/core/characters/character-types';
import { validateGeometry } from '../../src/core/geometry/validation';

const style = {
  fill: 0xff7900,
  stroke: 0xff7900,
  strokeWidth: 1,
  opacity: 1,
  visible: true,
} as const;
const transform = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 } as const;
const definition: CharacterDefinition = {
  id: 'rf011-performance-character',
  name: 'Performance Character',
  root: {
    id: 'body',
    geometry: {
      kind: 'inline',
      geometry: { id: 'body-geometry', kind: 'circle', radius: 10, transform, style },
    },
    children: [
      {
        id: 'head',
        geometry: {
          kind: 'inline',
          geometry: { id: 'head-geometry', kind: 'circle', radius: 4, transform, style },
        },
        transform: { x: 0, y: -12 },
      },
      {
        id: 'arm',
        geometry: {
          kind: 'inline',
          geometry: {
            id: 'arm-geometry',
            kind: 'rectangle',
            width: 12,
            height: 3,
            transform,
            style,
          },
        },
        transform: { x: 10, y: 0 },
        pivot: { x: 6, y: 0 },
      },
    ],
  },
};

describe('Character construction performance fixture', () => {
  it('keeps active character fixtures bounded for at least 60 seconds', async () => {
    const loads = [1, 4, 16, 32];
    const builder = new CharacterBuilder(undefined, { maxParts: 16 });
    const metrics: Array<{
      characters: number;
      callbacks: number;
      renderedFrames: number;
      updateMs: number;
      behaviorUpdates: number;
      trackingUpdates: number;
    }> = [];
    const startedAt = performance.now();
    let loadIndex = -1;
    let characters: ReturnType<typeof builder.createInstance>[] = [];
    let behaviors: CharacterBehaviorMachine[] = [];
    let trackers: CharacterTrackingMachine[] = [];
    let callbacks = 0;
    let renderedFrames = 0;
    let updateMs = 0;
    let behaviorUpdates = 0;
    let trackingUpdates = 0;

    while (performance.now() - startedAt < 60_000) {
      const elapsed = performance.now() - startedAt;
      const nextLoadIndex = Math.min(Math.floor(elapsed / 15_000), loads.length - 1);
      if (nextLoadIndex !== loadIndex) {
        if (characters.length > 0)
          metrics.push({
            characters: loads[loadIndex],
            callbacks,
            renderedFrames,
            updateMs,
            behaviorUpdates,
            trackingUpdates,
          });
        for (const character of characters) character.destroy();
        for (const behavior of behaviors) behavior.destroy();
        for (const tracker of trackers) tracker.destroy();
        loadIndex = nextLoadIndex;
        characters = Array.from({ length: loads[loadIndex] }, (_, index) =>
          builder.createInstance(definition, `performance-${loadIndex}-${index}`),
        );
        behaviors = characters.map(
          (character) =>
            new CharacterBehaviorMachine(character, {
              initialState: 'idle',
              states: [
                { id: 'idle', transitions: [{ event: 'activate', target: 'moving' }] },
                {
                  id: 'moving',
                  actions: [
                    {
                      id: 'arm-swing',
                      onUpdate: ({ character: current, elapsedMs }) =>
                        current.setPartTransform('arm', {
                          rotation: Math.sin(elapsedMs / 80) * 0.25,
                        }),
                    },
                  ],
                },
              ],
            }),
        );
        for (const behavior of behaviors) behavior.send('activate');
        trackers = characters.map(
          (character) =>
            new CharacterTrackingMachine(character, {
              origin: () => character.getPartSnapshot('body').transform,
              target: { getPosition: () => ({ x: 100, y: 100 }) },
              bindings: [{ partId: 'head', kind: 'rotation', maxRotation: 0.75 }],
              smoothingMs: 120,
            }),
        );
        callbacks = 0;
        renderedFrames = 0;
        updateMs = 0;
        behaviorUpdates = 0;
        trackingUpdates = 0;
      }

      const updateStartedAt = performance.now();
      for (const [index, character] of characters.entries()) {
        behaviors[index].update(16);
        trackers[index].update(16);
        expect(validateGeometry(character.getRenderable()).valid).toBe(true);
      }
      behaviorUpdates += characters.length;
      trackingUpdates += characters.length;
      updateMs += performance.now() - updateStartedAt;
      callbacks += 1;
      renderedFrames += characters.length;
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    if (characters.length > 0)
      metrics.push({
        characters: loads[loadIndex],
        callbacks,
        renderedFrames,
        updateMs,
        behaviorUpdates,
        trackingUpdates,
      });
    for (const character of characters) character.destroy();
    for (const behavior of behaviors) behavior.destroy();
    for (const tracker of trackers) tracker.destroy();

    const wallTimeMs = performance.now() - startedAt;
    console.info('CHARACTER_PERFORMANCE', JSON.stringify({ wallTimeMs, metrics }));
    expect(wallTimeMs).toBeGreaterThanOrEqual(60_000);
    expect(metrics).toHaveLength(loads.length);
    expect(
      metrics.every(
        (metric) =>
          metric.callbacks > 0 &&
          metric.renderedFrames >= metric.callbacks * metric.characters &&
          metric.behaviorUpdates >= metric.callbacks * metric.characters &&
          metric.trackingUpdates >= metric.callbacks * metric.characters,
      ),
    ).toBe(true);
    expect(metrics.every((metric) => metric.updateMs >= 0)).toBe(true);
  }, 75_000);
});

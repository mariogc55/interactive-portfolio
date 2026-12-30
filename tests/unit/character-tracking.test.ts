import { describe, expect, it } from 'vitest';
import { CharacterBehaviorMachine } from '../../src/core/characters/character-behavior';
import { CharacterBuilder } from '../../src/core/characters/character-builder';
import { CharacterTrackingMachine } from '../../src/core/characters/character-tracking';
import type { CharacterDefinition } from '../../src/core/characters/character-types';

const definition: CharacterDefinition = {
  id: 'tracking-character',
  name: 'Tracking Character',
  root: {
    id: 'body',
    geometry: {
      kind: 'inline',
      geometry: {
        id: 'body-geometry',
        kind: 'circle',
        radius: 10,
        transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
        style: { opacity: 1, visible: true },
      },
    },
    children: [
      {
        id: 'eye',
        geometry: {
          kind: 'inline',
          geometry: {
            id: 'eye-geometry',
            kind: 'circle',
            radius: 3,
            transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
            style: { opacity: 1, visible: true },
          },
        },
      },
      {
        id: 'head',
        geometry: {
          kind: 'inline',
          geometry: {
            id: 'head-geometry',
            kind: 'circle',
            radius: 6,
            transform: { x: 0, y: -12, rotation: 0, scaleX: 1, scaleY: 1 },
            style: { opacity: 1, visible: true },
          },
        },
        transform: { x: 0, y: -12 },
      },
    ],
  },
};

function createCharacter(instanceId = `tracking-${Math.random()}`) {
  return new CharacterBuilder().createInstance(definition, instanceId);
}

describe('CharacterTrackingMachine', () => {
  it('acquires a target and follows it progressively with a bounded rotation', () => {
    const character = createCharacter();
    let target = { x: 100, y: 100 };
    const availability: boolean[] = [];
    const tracker = new CharacterTrackingMachine(character, {
      origin: { x: 0, y: 0 },
      target: { getPosition: () => target },
      bindings: [{ partId: 'eye', kind: 'rotation', maxRotation: 0.5 }],
      smoothingMs: 100,
      maxDeltaMs: 1_000,
      maxRotationSpeed: undefined,
      onTargetAvailabilityChange: (available) => availability.push(available),
    });

    tracker.update(16);
    const first = character.getPartSnapshot('eye').transform.rotation;
    tracker.update(1000);
    const settled = character.getPartSnapshot('eye').transform.rotation;
    expect(first).toBeGreaterThan(0);
    expect(settled).toBeCloseTo(0.5, 4);
    expect(tracker.snapshot.targetAvailable).toBe(true);
    target = { x: 0, y: 0 };
    for (let index = 0; index < 10; index += 1) tracker.update(100);
    expect(character.getPartSnapshot('eye').transform.rotation).toBeCloseTo(0, 4);
    expect(availability).toEqual([true]);
    character.destroy();
  });

  it('applies dead zones, approach distance, position limits and a speed limit', () => {
    const character = createCharacter();
    let target = { x: 0, y: 0 };
    const tracker = new CharacterTrackingMachine(character, {
      origin: { x: 0, y: 0 },
      target: { getPosition: () => target },
      bindings: [{ partId: 'eye', kind: 'position', maxOffset: { x: 20, y: 10 } }],
      deadZone: 4,
      approachDistance: 8,
      maxSpeed: 50,
      smoothingMs: 1,
      maxDeltaMs: 1_000,
    });
    tracker.update(100);
    expect(character.getPartSnapshot('head').transform.x).toBe(0);
    target = { x: 100, y: 100 };
    tracker.update(100);
    const first = character.getPartSnapshot('eye').transform;
    expect(first.x).toBeCloseTo(4.472, 3);
    expect(first.y).toBeCloseTo(2.236, 3);
    tracker.update(1000);
    const limited = character.getPartSnapshot('eye').transform;
    expect(limited.x).toBeCloseTo(20, 4);
    expect(limited.y).toBeCloseTo(10, 4);
    character.destroy();
  });

  it('is stable across update frequencies and returns to its base transform after release', () => {
    const first = createCharacter('tracking-first');
    const second = createCharacter('tracking-second');
    const target = { getPosition: () => ({ x: 80, y: 0 }) };
    const options = {
      origin: { x: 0, y: 0 },
      target,
      bindings: [
        { partId: 'head' as const, kind: 'position' as const, maxOffset: { x: 40, y: 40 } },
      ],
      smoothingMs: 120,
      maxSpeed: 1_000,
      maxDeltaMs: 1_000,
    };
    const firstTracker = new CharacterTrackingMachine(first, options);
    const secondTracker = new CharacterTrackingMachine(second, options);
    for (let index = 0; index < 10; index += 1) firstTracker.update(16);
    secondTracker.update(160);
    expect(first.getPartSnapshot('head').transform.x).toBeCloseTo(
      second.getPartSnapshot('head').transform.x,
      1,
    );
    firstTracker.releaseTarget();
    for (let index = 0; index < 20; index += 1) firstTracker.update(100);
    expect(first.getPartSnapshot('head').transform.x).toBeCloseTo(0, 4);
    secondTracker.destroy();
    firstTracker.destroy();
    first.destroy();
    second.destroy();
  });

  it('pauses, resumes, cancels, destroys and can feed RF-012 without sharing state', () => {
    const first = createCharacter('tracking-behavior-first');
    const second = createCharacter('tracking-behavior-second');
    const behavior = new CharacterBehaviorMachine(first, {
      initialState: 'idle',
      states: [
        { id: 'idle', transitions: [{ event: 'tracking.available', target: 'tracking' }] },
        { id: 'tracking', transitions: [{ event: 'tracking.lost', target: 'idle' }] },
      ],
    });
    let target: { x: number; y: number } | undefined = { x: 30, y: 0 };
    const tracker = new CharacterTrackingMachine(first, {
      origin: { x: 0, y: 0 },
      target: { getPosition: () => target },
      bindings: [{ partId: 'eye', kind: 'rotation' }],
      onTargetAvailabilityChange: (available) =>
        behavior.send(`tracking.${available ? 'available' : 'lost'}`),
    });
    tracker.update(100);
    expect(behavior.snapshot.stateId).toBe('tracking');
    const firstRotation = first.getPartSnapshot('eye').transform.rotation;
    tracker.pause();
    tracker.update(100);
    expect(first.getPartSnapshot('eye').transform.rotation).toBe(firstRotation);
    tracker.resume();
    target = undefined;
    tracker.update(100);
    expect(behavior.snapshot.stateId).toBe('idle');
    tracker.cancel();
    expect(tracker.snapshot.status).toBe('paused');
    tracker.destroy();
    expect(() => tracker.update(1)).toThrow('destroyed');
    expect(second.getPartSnapshot('eye').transform.rotation).toBe(0);
    behavior.destroy();
    first.destroy();
    second.destroy();
  });

  it('rejects invalid parameters and target values', () => {
    const character = createCharacter();
    expect(
      () => new CharacterTrackingMachine(character, { bindings: [], smoothingMs: 0 }),
    ).toThrow();
    expect(
      () =>
        new CharacterTrackingMachine(character, {
          bindings: [{ partId: 'eye', kind: 'rotation', maxRotation: Number.NaN }],
        }),
    ).toThrow();
    const tracker = new CharacterTrackingMachine(character, {
      origin: { x: 0, y: 0 },
      bindings: [{ partId: 'eye', kind: 'rotation' }],
    });
    expect(() =>
      tracker.acquireTarget({ getPosition: () => ({ x: Number.NaN, y: 0 }) }),
    ).not.toThrow();
    expect(() => tracker.update(16)).toThrow('target position');
    expect(() => tracker.update(101)).toThrow('target position');
    character.destroy();
  });
});

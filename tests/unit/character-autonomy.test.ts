import { describe, expect, it } from 'vitest';
import { CharacterAutonomyController } from '../../src/core/characters/character-autonomy';
import { CharacterBuilder } from '../../src/core/characters/character-builder';
import type { CharacterDefinition } from '../../src/core/characters/character-types';

const definition: CharacterDefinition = {
  id: 'autonomy-character',
  name: 'Autonomy Character',
  root: {
    id: 'body',
    geometry: {
      kind: 'inline',
      geometry: {
        id: 'body-geometry',
        kind: 'circle',
        radius: 10,
        transform: { x: 100, y: 100, rotation: 0, scaleX: 1, scaleY: 1 },
        style: { opacity: 1, visible: true },
      },
    },
  },
};

function createCharacter(id: string) {
  return new CharacterBuilder().createInstance(definition, id);
}

const options = {
  initialDelayMs: 10,
  restDurationMs: 20,
  exploreDurationMs: 20,
  gestureDurationMs: 20,
  transformDurationMs: 20,
  recoveryMs: 30,
  movementBounds: { minX: 90, maxX: 110, minY: 90, maxY: 110 },
  transformChance: 1,
  seed: 123,
};

describe('CharacterAutonomyController', () => {
  it('waits, transitions through autonomous states and exposes bounded targets', () => {
    const character = createCharacter('autonomy-one');
    const transitions: string[] = [];
    const updates: string[] = [];
    const controller = new CharacterAutonomyController(character, {
      ...options,
      onTransition: (from, to) => transitions.push(`${from}->${to}`),
      callbacks: {
        rest: { onUpdate: () => updates.push('rest') },
        explore: { onUpdate: (context) => updates.push(`explore:${context.progress}`) },
        gesture: { onUpdate: () => updates.push('gesture') },
        transform: { onUpdate: () => updates.push('transform') },
      },
    });

    controller.update(10);
    expect(controller.snapshot.stateId).toBe('rest');
    expect(updates).toEqual([]);
    controller.update(20);
    expect(controller.snapshot.stateId).toBe('explore');
    expect(controller.snapshot.target).toMatchObject({
      x: expect.any(Number),
      y: expect.any(Number),
    });
    expect(controller.snapshot.target!.x).toBeGreaterThanOrEqual(90);
    expect(controller.snapshot.target!.x).toBeLessThanOrEqual(110);
    controller.update(20);
    controller.update(20);
    controller.update(20);
    expect(controller.snapshot.stateId).toBe('rest');
    expect(controller.snapshot.transitionCount).toBe(4);
    expect(transitions).toEqual([
      'rest->explore',
      'explore->gesture',
      'gesture->transform',
      'transform->rest',
    ]);
    expect(updates).toEqual(expect.arrayContaining(['rest', 'gesture', 'transform']));
    character.destroy();
  });

  it('interrupts autonomy for interaction, recovers, pauses and cancels safely', () => {
    const character = createCharacter('autonomy-interaction');
    let resets = 0;
    const controller = new CharacterAutonomyController(character, {
      ...options,
      onReset: () => {
        resets += 1;
      },
    });

    controller.update(10);
    controller.update(20);
    controller.interruptForInteraction(30);
    expect(controller.snapshot.recoveryMs).toBe(30);
    controller.update(20);
    expect(controller.snapshot.recoveryMs).toBe(10);
    controller.update(10);
    expect(controller.snapshot.status).toBe('running');
    controller.interruptForInteraction(0);
    expect(controller.snapshot.status).toBe('running');
    controller.pause();
    controller.update(100);
    expect(controller.snapshot.status).toBe('paused');
    controller.resume();
    expect(controller.snapshot.status).toBe('running');
    controller.cancel();
    expect(controller.snapshot.status).toBe('paused');
    expect(resets).toBe(3);
    controller.destroy();
    controller.destroy();
    expect(() => controller.update(1)).toThrow('destroyed');
    character.destroy();
  });

  it('keeps instances independent and rejects invalid configuration', () => {
    const first = createCharacter('autonomy-first');
    const second = createCharacter('autonomy-second');
    const firstController = new CharacterAutonomyController(first, options);
    const secondController = new CharacterAutonomyController(second, options);
    firstController.update(10);
    firstController.update(20);
    expect(firstController.snapshot.stateId).toBe('explore');
    expect(secondController.snapshot.stateId).toBe('rest');
    expect(() => firstController.update(-1)).toThrow('Autonomy delta');
    expect(() => firstController.update(Number.POSITIVE_INFINITY)).toThrow('Autonomy delta');
    expect(() => firstController.interruptForInteraction(-1)).toThrow('recovery');
    expect(
      () => new CharacterAutonomyController(first, { ...options, transformChance: 2 }),
    ).toThrow();
    expect(
      () => new CharacterAutonomyController(first, { ...options, initialDelayMs: 0 }),
    ).toThrow();
    expect(
      () => new CharacterAutonomyController(first, { ...options, priority: Number.NaN }),
    ).toThrow();
    expect(
      () =>
        new CharacterAutonomyController(first, {
          ...options,
          movementBounds: { minX: Number.NaN, maxX: 2, minY: 0, maxY: 2 },
        }),
    ).toThrow();
    expect(
      () =>
        new CharacterAutonomyController(first, {
          ...options,
          movementBounds: { minX: 1, maxX: 1, minY: 0, maxY: 2 },
        }),
    ).toThrow();
    firstController.destroy();
    secondController.destroy();
    first.destroy();
    second.destroy();
  });
});

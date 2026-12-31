import { describe, expect, it } from 'vitest';
import { CharacterBuilder } from '../../src/core/characters/character-builder';
import { CharacterReactionController } from '../../src/core/characters/character-reactions';
import type { CharacterDefinition } from '../../src/core/characters/character-types';

const definition: CharacterDefinition = {
  id: 'reaction-character',
  name: 'Reaction Character',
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
  },
};

function createCharacter(id: string) {
  return new CharacterBuilder().createInstance(definition, id);
}

describe('CharacterReactionController', () => {
  it('triggers configured reactions, completes them and prevents cooldown repeats', () => {
    const character = createCharacter('reaction-one');
    const entered: string[] = [];
    const controller = new CharacterReactionController(character, [
      { kind: 'salute', durationMs: 100, cooldownMs: 300, onEnter: () => entered.push('salute') },
      { kind: 'surprise', durationMs: 50, priority: 2 },
    ]);

    expect(controller.trigger('salute')).toBe(true);
    expect(controller.trigger('salute')).toBe(false);
    expect(controller.snapshot).toMatchObject({ active: true, kind: 'salute', elapsedMs: 0 });
    controller.update(100);
    expect(controller.snapshot.active).toBe(false);
    controller.update(200);
    expect(controller.trigger('salute')).toBe(true);
    expect(entered).toEqual(['salute', 'salute']);
    character.destroy();
  });

  it('allows higher priority interruption and keeps instances independent', () => {
    const first = createCharacter('reaction-first');
    const second = createCharacter('reaction-second');
    const firstController = new CharacterReactionController(first, [
      { kind: 'curiosity', durationMs: 500, priority: 1 },
      { kind: 'surprise', durationMs: 100, priority: 2 },
    ]);
    const secondController = new CharacterReactionController(second, [
      { kind: 'curiosity', durationMs: 500, priority: 1 },
      { kind: 'surprise', durationMs: 100, priority: 2 },
    ]);
    expect(firstController.trigger('curiosity')).toBe(true);
    expect(firstController.trigger('curiosity')).toBe(false);
    expect(firstController.trigger('surprise')).toBe(true);
    expect(secondController.snapshot.active).toBe(false);
    firstController.cancel();
    expect(firstController.snapshot.active).toBe(false);
    firstController.destroy();
    secondController.destroy();
    first.destroy();
    second.destroy();
  });

  it('rejects invalid definitions and releases safely', () => {
    const character = createCharacter('reaction-invalid');
    expect(() => new CharacterReactionController(character, [])).toThrow();
    expect(
      () => new CharacterReactionController(character, [{ kind: 'salute', durationMs: 0 }]),
    ).toThrow();
    const controller = new CharacterReactionController(character, [
      { kind: 'salute', durationMs: 10 },
    ]);
    controller.destroy();
    controller.destroy();
    expect(() => controller.update(1)).toThrow('destroyed');
    character.destroy();
  });
});

import { describe, expect, it } from 'vitest';
import { CharacterBehaviorMachine } from '../../src/core/characters/character-behavior';
import { CharacterBuilder } from '../../src/core/characters/character-builder';
import type { CharacterDefinition } from '../../src/core/characters/character-types';

const definition: CharacterDefinition = {
  id: 'behavior-character',
  name: 'Behavior Character',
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

function createCharacter() {
  return new CharacterBuilder().createInstance(definition, `instance-${Math.random()}`);
}

describe('CharacterBehaviorMachine', () => {
  it('transitions by event and runs enter/update/exit actions against one character', () => {
    const character = createCharacter();
    const calls: string[] = [];
    const machine = new CharacterBehaviorMachine(character, {
      initialState: 'idle',
      states: [
        {
          id: 'idle',
          actions: [
            {
              id: 'idle-action',
              onEnter: () => calls.push('idle-enter'),
              onExit: () => calls.push('idle-exit'),
            },
          ],
          transitions: [{ event: 'move', target: 'moving' }],
        },
        {
          id: 'moving',
          actions: [
            { id: 'move-action', onUpdate: ({ deltaMs }) => calls.push(`move-update:${deltaMs}`) },
          ],
          transitions: [{ event: 'stop', target: 'idle' }],
        },
      ],
    });

    expect(machine.snapshot).toMatchObject({ stateId: 'idle', status: 'running', elapsedMs: 0 });
    expect(machine.send('move')).toBe(true);
    machine.update(25);
    expect(machine.snapshot).toMatchObject({ stateId: 'moving', elapsedMs: 25 });
    expect(calls).toEqual(['idle-enter', 'idle-exit', 'move-update:25']);
    expect(machine.send('unknown')).toBe(false);
    expect(machine.send('stop')).toBe(true);
    expect(machine.snapshot.stateId).toBe('idle');
    character.destroy();
  });

  it('supports timed transitions, priority, guards, pause, resume and cancel', () => {
    const character = createCharacter();
    const machine = new CharacterBehaviorMachine(character, {
      initialState: 'idle',
      states: [
        {
          id: 'idle',
          transitions: [
            {
              event: 'interact',
              target: 'interaction',
              priority: 1,
              guard: (value) => value === 'allowed',
            },
            { event: 'interact', target: 'moving' },
          ],
        },
        { id: 'moving', transitions: [{ afterMs: 100, target: 'idle' }] },
        { id: 'interaction', transitions: [{ afterMs: 50, target: 'idle' }] },
      ],
    });

    expect(machine.send('interact', 'blocked')).toBe(true);
    expect(machine.snapshot.stateId).toBe('moving');
    machine.pause();
    machine.update(200);
    expect(machine.snapshot).toMatchObject({ stateId: 'moving', status: 'paused', elapsedMs: 0 });
    machine.resume();
    machine.update(100);
    expect(machine.snapshot.stateId).toBe('idle');
    expect(machine.send('interact', 'allowed')).toBe(true);
    machine.cancel();
    expect(machine.snapshot.status).toBe('paused');
    character.destroy();
  });

  it('keeps independent instances isolated and releases lifecycle state', () => {
    const first = createCharacter();
    const second = createCharacter();
    const makeMachine = (character: typeof first) =>
      new CharacterBehaviorMachine(character, {
        initialState: 'idle',
        states: [
          { id: 'idle', transitions: [{ event: 'go', target: 'moving' }] },
          { id: 'moving' },
        ],
      });
    const firstMachine = makeMachine(first);
    const secondMachine = makeMachine(second);

    firstMachine.send('go');
    expect(firstMachine.snapshot.stateId).toBe('moving');
    expect(secondMachine.snapshot.stateId).toBe('idle');
    firstMachine.destroy();
    expect(() => firstMachine.update(1)).toThrow('destroyed');
    expect(secondMachine.snapshot.status).toBe('running');
    secondMachine.destroy();
    first.destroy();
    second.destroy();
  });

  it('rejects invalid definitions and invalid temporal input', () => {
    const character = createCharacter();
    expect(
      () =>
        new CharacterBehaviorMachine(character, {
          initialState: 'missing',
          states: [{ id: 'idle', transitions: [{ afterMs: -1, target: 'idle' }] }],
        }),
    ).toThrow();
    const machine = new CharacterBehaviorMachine(character, {
      initialState: 'idle',
      states: [{ id: 'idle' }],
    });
    expect(() => machine.update(-1)).toThrow();
    expect(() => machine.update(Number.POSITIVE_INFINITY)).toThrow();
    character.destroy();
  });
});

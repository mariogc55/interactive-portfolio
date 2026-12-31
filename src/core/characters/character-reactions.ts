import type { CharacterInstance } from './character-builder';
import { CharacterBehaviorMachine } from './character-behavior';
import type { CharacterBehaviorDefinition } from './behavior-types';
import type {
  CharacterReactionDefinition,
  CharacterReactionKind,
  CharacterReactionSnapshot,
} from './reaction-types';

export class CharacterReactionController<Payload = unknown> {
  private readonly machine: CharacterBehaviorMachine<Payload>;
  private readonly definitions: ReadonlyMap<
    CharacterReactionKind,
    CharacterReactionDefinition<Payload>
  >;
  private readonly lastTriggeredAt = new Map<CharacterReactionKind, number>();
  private clockMs = 0;

  constructor(
    character: CharacterInstance,
    definitions: readonly CharacterReactionDefinition<Payload>[],
  ) {
    validateDefinitions(definitions);
    this.definitions = new Map(definitions.map((definition) => [definition.kind, definition]));
    const states = [
      {
        id: 'idle',
        transitions: definitions.map((definition) => ({
          event: definition.kind,
          target: definition.kind,
        })),
      },
      ...definitions.map((definition) => ({
        id: definition.kind,
        actions: [
          {
            id: `${definition.kind}-action`,
            onEnter: definition.onEnter,
            onUpdate: definition.onUpdate,
            onExit: definition.onExit,
          },
        ],
        transitions: [
          { afterMs: definition.durationMs, target: 'idle' },
          ...definitions.map((candidate) => ({ event: candidate.kind, target: candidate.kind })),
        ],
      })),
    ] as CharacterBehaviorDefinition<Payload>['states'];
    this.machine = new CharacterBehaviorMachine(character, { initialState: 'idle', states });
  }

  get snapshot(): CharacterReactionSnapshot {
    const stateId = this.machine.snapshot.stateId;
    return {
      active: stateId !== 'idle',
      kind: stateId === 'idle' ? undefined : (stateId as CharacterReactionKind),
      elapsedMs: this.machine.snapshot.elapsedMs,
    };
  }

  trigger(kind: CharacterReactionKind, payload?: Payload): boolean {
    const definition = this.definitions.get(kind);
    if (!definition) return false;
    const lastTriggered = this.lastTriggeredAt.get(kind);
    if (lastTriggered !== undefined && this.clockMs - lastTriggered < (definition.cooldownMs ?? 0))
      return false;
    const activeKind = this.snapshot.kind;
    if (activeKind) {
      const activePriority = this.definitions.get(activeKind)?.priority ?? 0;
      if ((definition.priority ?? 0) <= activePriority) return false;
    }
    if (!this.machine.send(kind, payload)) return false;
    this.lastTriggeredAt.set(kind, this.clockMs);
    return true;
  }

  update(deltaMs: number): void {
    if (!Number.isFinite(deltaMs) || deltaMs < 0)
      throw new Error('Reaction delta must be finite and non-negative.');
    this.clockMs += deltaMs;
    this.machine.update(deltaMs);
  }

  pause(): void {
    this.machine.pause();
  }
  resume(): void {
    this.machine.resume();
  }
  cancel(): void {
    this.machine.cancel();
    this.machine.reset();
  }
  destroy(): void {
    this.machine.destroy();
  }
}

function validateDefinitions<Payload>(
  definitions: readonly CharacterReactionDefinition<Payload>[],
): void {
  if (!definitions.length) throw new Error('Character reactions require at least one definition.');
  const kinds = new Set<CharacterReactionKind>();
  for (const definition of definitions) {
    if (kinds.has(definition.kind)) throw new Error(`Reaction "${definition.kind}" is duplicated.`);
    kinds.add(definition.kind);
    if (!Number.isFinite(definition.durationMs) || definition.durationMs <= 0)
      throw new Error(`Reaction "${definition.kind}" duration must be positive and finite.`);
    if (definition.priority !== undefined && !Number.isFinite(definition.priority))
      throw new Error(`Reaction "${definition.kind}" priority must be finite.`);
    if (
      definition.cooldownMs !== undefined &&
      (!Number.isFinite(definition.cooldownMs) || definition.cooldownMs < 0)
    )
      throw new Error(`Reaction "${definition.kind}" cooldown must be non-negative and finite.`);
  }
}

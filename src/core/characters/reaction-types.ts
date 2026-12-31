import type { CharacterBehaviorContext } from './behavior-types';

export type CharacterReactionKind = 'surprise' | 'evasion' | 'salute' | 'curiosity';

export type CharacterReactionDefinition<Payload = unknown> = {
  readonly kind: CharacterReactionKind;
  readonly durationMs: number;
  readonly priority?: number;
  readonly cooldownMs?: number;
  readonly onEnter?: (context: CharacterBehaviorContext<Payload>) => void;
  readonly onUpdate?: (context: CharacterBehaviorContext<Payload>) => void;
  readonly onExit?: (context: CharacterBehaviorContext<Payload>) => void;
};

export type CharacterReactionSnapshot = {
  readonly active: boolean;
  readonly kind?: CharacterReactionKind;
  readonly elapsedMs: number;
};

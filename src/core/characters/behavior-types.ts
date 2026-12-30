import type { CharacterInstance } from './character-builder';

export type CharacterBehaviorStateId = string;
export type CharacterBehaviorEvent = string;

export type CharacterBehaviorContext<Payload = unknown> = {
  readonly character: CharacterInstance;
  readonly stateId: CharacterBehaviorStateId;
  readonly elapsedMs: number;
  readonly deltaMs: number;
  readonly payload?: Payload;
};

export type CharacterBehaviorAction<Payload = unknown> = {
  readonly id: string;
  readonly onEnter?: (context: CharacterBehaviorContext<Payload>) => void;
  readonly onUpdate?: (context: CharacterBehaviorContext<Payload>) => void;
  readonly onExit?: (context: CharacterBehaviorContext<Payload>) => void;
};

export type CharacterBehaviorTransition<Payload = unknown> = {
  readonly event?: CharacterBehaviorEvent;
  readonly target: CharacterBehaviorStateId;
  readonly afterMs?: number;
  readonly priority?: number;
  readonly guard?: (payload: Payload | undefined) => boolean;
};

export type CharacterBehaviorState<Payload = unknown> = {
  readonly id: CharacterBehaviorStateId;
  readonly actions?: readonly CharacterBehaviorAction<Payload>[];
  readonly transitions?: readonly CharacterBehaviorTransition<Payload>[];
  readonly onEnter?: (context: CharacterBehaviorContext<Payload>) => void;
  readonly onUpdate?: (context: CharacterBehaviorContext<Payload>) => void;
  readonly onExit?: (context: CharacterBehaviorContext<Payload>) => void;
};

export type CharacterBehaviorDefinition<Payload = unknown> = {
  readonly initialState: CharacterBehaviorStateId;
  readonly states: readonly CharacterBehaviorState<Payload>[];
};

export type CharacterBehaviorStatus = 'running' | 'paused' | 'destroyed';

export type CharacterBehaviorSnapshot = {
  readonly stateId: CharacterBehaviorStateId;
  readonly status: CharacterBehaviorStatus;
  readonly elapsedMs: number;
};

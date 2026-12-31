import type { CharacterInstance } from './character-builder';
import type { CharacterBehaviorStatus } from './behavior-types';
import type { Point } from '../geometry/types';

export type AutonomousBehaviorState = 'rest' | 'explore' | 'gesture' | 'transform';

export type AutonomousMovementBounds = {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
};

export type AutonomousBehaviorContext = {
  readonly character: CharacterInstance;
  readonly stateId: AutonomousBehaviorState;
  readonly elapsedMs: number;
  readonly deltaMs: number;
  readonly progress: number;
  readonly origin?: Point;
  readonly target?: Point;
};

export type AutonomousBehaviorCallbacks = {
  readonly onEnter?: (context: AutonomousBehaviorContext) => void;
  readonly onUpdate?: (context: AutonomousBehaviorContext) => void;
  readonly onExit?: (context: AutonomousBehaviorContext) => void;
};

export type AutonomousBehaviorOptions = {
  readonly initialDelayMs?: number;
  readonly restDurationMs?: number;
  readonly exploreDurationMs?: number;
  readonly gestureDurationMs?: number;
  readonly transformDurationMs?: number;
  readonly recoveryMs?: number;
  readonly priority?: number;
  readonly transformChance?: number;
  readonly seed?: number;
  readonly movementBounds?: AutonomousMovementBounds;
  readonly callbacks?: Partial<Record<AutonomousBehaviorState, AutonomousBehaviorCallbacks>>;
  readonly onReset?: (character: CharacterInstance) => void;
  readonly onTransition?: (from: AutonomousBehaviorState, to: AutonomousBehaviorState) => void;
};

export type AutonomousBehaviorSnapshot = {
  readonly stateId: AutonomousBehaviorState;
  readonly status: CharacterBehaviorStatus;
  readonly active: boolean;
  readonly recoveryMs: number;
  readonly priority: number;
  readonly transitionCount: number;
  readonly target?: Point;
};

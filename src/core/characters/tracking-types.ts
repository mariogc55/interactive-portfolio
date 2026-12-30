import type { CharacterInstance } from './character-builder';

export type TrackingPoint = { readonly x: number; readonly y: number };
export type TrackingVector = { readonly x: number; readonly y: number };

export type CharacterTrackingTarget = {
  readonly getPosition: () => TrackingPoint | undefined;
};

export type CharacterTrackingBinding =
  | {
      readonly partId: string;
      readonly kind: 'rotation';
      readonly maxRotation?: number;
      readonly maxRotationSpeed?: number;
      readonly angleOffset?: number;
    }
  | {
      readonly partId: string;
      readonly kind: 'position';
      readonly maxOffset?: TrackingVector;
    };

export type CharacterTrackingOptions = {
  readonly target?: CharacterTrackingTarget;
  readonly bindings: readonly CharacterTrackingBinding[];
  readonly origin?: TrackingPoint | (() => TrackingPoint | undefined);
  readonly smoothingMs?: number;
  readonly maxSpeed?: number;
  readonly approachDistance?: number;
  readonly deadZone?: number;
  readonly maxDeltaMs?: number;
  readonly onTargetAvailabilityChange?: (available: boolean) => void;
};

export type CharacterTrackingStatus = 'running' | 'paused' | 'destroyed';

export type CharacterTrackingSnapshot = {
  readonly status: CharacterTrackingStatus;
  readonly targetAcquired: boolean;
  readonly targetAvailable: boolean;
  readonly distance: number;
  readonly position?: TrackingPoint;
  readonly velocity: TrackingVector;
};

export type CharacterTrackingContext = {
  readonly character: CharacterInstance;
  readonly snapshot: CharacterTrackingSnapshot;
};

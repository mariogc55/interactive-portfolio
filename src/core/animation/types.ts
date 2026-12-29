export type AnimationTarget = {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  alpha: number;
};

export type AnimationStep = {
  readonly target: AnimationTarget;
  readonly to: Partial<AnimationTarget>;
  readonly duration: number;
  readonly delay?: number;
  readonly ease?: string;
  readonly position?: number | string;
};

export type AnimationSequence = {
  readonly steps: readonly AnimationStep[];
  readonly repeat?: number;
  readonly yoyo?: boolean;
  readonly paused?: boolean;
  readonly onUpdate?: () => void;
  readonly onComplete?: () => void;
};

export interface AnimationHandle {
  play(): void;
  pause(): void;
  resume(): void;
  restart(): void;
  stop(): void;
  cancel(): void;
  seek(progress: number): void;
  isActive(): boolean;
}

export interface AnimationAdapter {
  create(sequence: AnimationSequence): AnimationHandle;
}

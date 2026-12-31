import type { AnimationAdapter, AnimationHandle, AnimationTarget } from '../animation/types';

export type SceneTransitionId = string;

export type SceneTransitionOptions = {
  readonly duration?: number;
  readonly ease?: string;
  readonly reducedMotion?: boolean;
};

export type SceneTransitionResult = 'completed' | 'cancelled' | 'skipped';

export type SceneTransitionControllerOptions = {
  readonly adapter: AnimationAdapter;
  readonly getTarget: (sceneId: SceneTransitionId) => AnimationTarget | undefined;
  readonly getTargets: () => readonly AnimationTarget[];
  readonly defaultDuration?: number;
  readonly defaultEase?: string;
};

export class SceneTransitionController {
  private readonly adapter: AnimationAdapter;
  private readonly getTarget: SceneTransitionControllerOptions['getTarget'];
  private readonly getTargets: SceneTransitionControllerOptions['getTargets'];
  private readonly defaultDuration: number;
  private readonly defaultEase: string;
  private active?: AnimationHandle;
  private pendingResolve?: (result: SceneTransitionResult) => void;
  private destroyed = false;

  constructor(options: SceneTransitionControllerOptions) {
    if (!options.adapter) throw new Error('Scene transitions require an animation adapter.');
    if (
      !Number.isFinite(options.defaultDuration ?? 0.22) ||
      (options.defaultDuration ?? 0.22) <= 0
    ) {
      throw new Error('Scene transition duration must be positive and finite.');
    }
    if (!(options.defaultEase ?? 'power2.out').trim())
      throw new Error('Scene transition easing is required.');
    this.adapter = options.adapter;
    this.getTarget = options.getTarget;
    this.getTargets = options.getTargets;
    this.defaultDuration = options.defaultDuration ?? 0.22;
    this.defaultEase = options.defaultEase ?? 'power2.out';
  }

  transition(
    sceneId: SceneTransitionId,
    options: SceneTransitionOptions = {},
  ): Promise<SceneTransitionResult> {
    this.assertAlive();
    this.cancel();
    const target = this.getTarget(sceneId);
    if (!target) return Promise.resolve('skipped');
    this.resetTargets();
    if (options.reducedMotion) return Promise.resolve('skipped');
    const duration = options.duration ?? this.defaultDuration;
    const ease = options.ease ?? this.defaultEase;
    validateDuration(duration);
    if (!ease.trim()) throw new Error('Scene transition easing is required.');
    target.alpha = 0;
    target.y = 10;
    return new Promise<SceneTransitionResult>((resolve) => {
      this.pendingResolve = resolve;
      this.active = this.adapter.create({
        paused: true,
        steps: [{ target, to: { alpha: 1, y: 0 }, duration, ease }],
        onComplete: () => {
          this.active = undefined;
          this.pendingResolve = undefined;
          this.resetTargets();
          resolve('completed');
        },
      });
      this.active.play();
    });
  }

  cancel(): void {
    if (this.active) this.active.cancel();
    this.active = undefined;
    const resolve = this.pendingResolve;
    this.pendingResolve = undefined;
    this.resetTargets();
    resolve?.('cancelled');
  }

  destroy(): void {
    if (this.destroyed) return;
    this.cancel();
    this.destroyed = true;
  }

  private resetTargets(): void {
    for (const target of this.getTargets()) {
      target.alpha = 1;
      target.y = 0;
    }
  }

  private assertAlive(): void {
    if (this.destroyed) throw new Error('Scene transition controller has been destroyed.');
  }
}

function validateDuration(duration: number): void {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Scene transition duration must be positive and finite.');
  }
}

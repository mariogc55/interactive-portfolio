import { describe, expect, it, vi } from 'vitest';
import { SceneTransitionController } from '../../src/core/scenes/scene-transition-controller';
import type {
  AnimationAdapter,
  AnimationHandle,
  AnimationTarget,
} from '../../src/core/animation/types';

function createTarget() {
  return { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, alpha: 1 } satisfies AnimationTarget;
}

function createAdapter() {
  let complete: (() => void) | undefined;
  const handle: AnimationHandle = {
    play: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    restart: vi.fn(),
    stop: vi.fn(),
    cancel: vi.fn(),
    seek: vi.fn(),
    isActive: vi.fn(() => true),
  };
  const adapter: AnimationAdapter = {
    create: vi.fn((sequence) => {
      complete = sequence.onComplete;
      return handle;
    }),
  };
  return { adapter, handle, complete: () => complete?.() };
}

describe('SceneTransitionController', () => {
  it('animates a target and resets it after completion', async () => {
    const target = createTarget();
    const { adapter, handle, complete } = createAdapter();
    const controller = new SceneTransitionController({
      adapter,
      getTarget: (sceneId) => (sceneId === 'profile' ? target : undefined),
      getTargets: () => [target],
    });

    const transition = controller.transition('profile', { duration: 0.18, ease: 'power2.out' });
    expect(target).toMatchObject({ alpha: 0, y: 10 });
    expect(handle.play).toHaveBeenCalledOnce();
    complete();
    await expect(transition).resolves.toBe('completed');
    expect(target).toMatchObject({ alpha: 1, y: 0 });
    controller.destroy();
  });

  it('cancels an obsolete transition and skips reduced motion or unknown scenes', async () => {
    const target = createTarget();
    const { adapter, handle } = createAdapter();
    const controller = new SceneTransitionController({
      adapter,
      getTarget: (sceneId) => (sceneId === 'profile' ? target : undefined),
      getTargets: () => [target],
    });

    const first = controller.transition('profile');
    const second = controller.transition('skills');
    await expect(first).resolves.toBe('cancelled');
    await expect(second).resolves.toBe('skipped');
    expect(handle.cancel).toHaveBeenCalledOnce();
    await expect(controller.transition('profile', { reducedMotion: true })).resolves.toBe(
      'skipped',
    );
    controller.destroy();
    expect(() => controller.transition('profile')).toThrow('destroyed');
  });

  it('rejects invalid duration and easing configuration', () => {
    const target = createTarget();
    const { adapter } = createAdapter();
    expect(
      () =>
        new SceneTransitionController({
          adapter,
          getTarget: () => target,
          getTargets: () => [target],
          defaultDuration: 0,
        }),
    ).toThrow();
    const controller = new SceneTransitionController({
      adapter,
      getTarget: () => target,
      getTargets: () => [target],
    });
    expect(() => controller.transition('home', { duration: 0 })).toThrow();
    expect(() => controller.transition('home', { ease: ' ' })).toThrow();
    controller.destroy();
  });
});

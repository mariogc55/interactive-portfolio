import { describe, expect, it, vi } from 'vitest';
import { GsapAnimationAdapter } from '../../src/infrastructure/animation/gsap/gsap-animation-adapter';
import type { AnimationTarget } from '../../src/core/animation/types';
import { getContinuousRotationEnd } from '../../src/core/animation/continuous-rotation';

const target = (): AnimationTarget => ({
  x: 0,
  y: 0,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  alpha: 1,
});

describe('GsapAnimationAdapter', () => {
  it('ends a continuous turn at the initial orientation plus one full turn', () => {
    const initialRotation = Math.PI / 4;

    expect(getContinuousRotationEnd(initialRotation)).toBeCloseTo(Math.PI / 4 + Math.PI * 2);
  });

  it('creates controlled timelines for transform properties', () => {
    const adapter = new GsapAnimationAdapter();
    const animated = target();
    const onUpdate = vi.fn();
    const handle = adapter.create({
      steps: [{ target: animated, to: { x: 100, rotation: Math.PI }, duration: 1 }],
      onUpdate,
    });

    handle.seek(1);

    expect(animated.x).toBeCloseTo(100);
    expect(animated.rotation).toBeCloseTo(Math.PI);
    expect(onUpdate).toHaveBeenCalled();
    handle.pause();
    handle.resume();
    handle.restart();
    handle.stop();
    handle.cancel();
  });

  it('rejects empty and invalid sequences', () => {
    const adapter = new GsapAnimationAdapter();

    expect(() => adapter.create({ steps: [] })).toThrow('at least one step');
    expect(() =>
      adapter.create({ steps: [{ target: target(), to: { x: 1 }, duration: 0 }] }),
    ).toThrow('duration');
    expect(() =>
      adapter.create({ steps: [{ target: target(), to: { x: 1 }, duration: 1, delay: -1 }] }),
    ).toThrow('delay');
  });
});

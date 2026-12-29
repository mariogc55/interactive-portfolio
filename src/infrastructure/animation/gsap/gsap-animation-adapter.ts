import { gsap } from 'gsap';
import type {
  AnimationAdapter,
  AnimationHandle,
  AnimationSequence,
} from '../../../core/animation/types';

class GsapAnimationHandle implements AnimationHandle {
  private readonly timeline: gsap.core.Timeline;

  constructor(timeline: gsap.core.Timeline) {
    this.timeline = timeline;
  }

  play(): void {
    this.timeline.play();
  }

  pause(): void {
    this.timeline.pause();
  }

  resume(): void {
    this.timeline.resume();
  }

  restart(): void {
    this.timeline.restart();
  }

  stop(): void {
    this.timeline.pause(0);
  }

  cancel(): void {
    this.timeline.kill();
  }

  seek(progress: number): void {
    this.timeline.progress(Math.min(1, Math.max(0, progress)));
  }

  isActive(): boolean {
    return this.timeline.isActive();
  }
}

export class GsapAnimationAdapter implements AnimationAdapter {
  create(sequence: AnimationSequence): AnimationHandle {
    validateSequence(sequence);
    const timeline = gsap.timeline({
      paused: sequence.paused ?? true,
      repeat: sequence.repeat ?? 0,
      yoyo: sequence.yoyo ?? false,
      onUpdate: sequence.onUpdate,
      onComplete: sequence.onComplete,
    });

    for (const step of sequence.steps) {
      timeline.to(
        step.target,
        {
          ...step.to,
          duration: step.duration,
          delay: step.delay ?? 0,
          ease: step.ease ?? 'none',
        },
        step.position,
      );
    }

    return new GsapAnimationHandle(timeline);
  }
}

function validateSequence(sequence: AnimationSequence): void {
  if (sequence.steps.length === 0) {
    throw new Error('Animation sequences require at least one step.');
  }
  for (const step of sequence.steps) {
    if (!Number.isFinite(step.duration) || step.duration <= 0) {
      throw new Error('Animation step duration must be greater than zero.');
    }
    if (step.delay !== undefined && (!Number.isFinite(step.delay) || step.delay < 0)) {
      throw new Error('Animation step delay must be a finite non-negative number.');
    }
  }
}

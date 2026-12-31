import { CharacterBehaviorMachine } from './character-behavior';
import type { CharacterInstance } from './character-builder';
import type { CharacterBehaviorDefinition } from './behavior-types';
import type {
  AutonomousBehaviorContext,
  AutonomousBehaviorOptions,
  AutonomousBehaviorSnapshot,
  AutonomousBehaviorState,
  AutonomousMovementBounds,
} from './autonomous-behavior-types';
import type { Point } from '../geometry/types';

const MAX_BEHAVIOR_DELTA_MS = 60_000;
const DEFAULT_BOUNDS: AutonomousMovementBounds = { minX: 132, maxX: 188, minY: 88, maxY: 136 };
const DEFAULT_PRIORITY = 0;

export class CharacterAutonomyController {
  private readonly character: CharacterInstance;
  private readonly options: Required<
    Pick<
      AutonomousBehaviorOptions,
      | 'initialDelayMs'
      | 'restDurationMs'
      | 'exploreDurationMs'
      | 'gestureDurationMs'
      | 'transformDurationMs'
      | 'recoveryMs'
      | 'priority'
      | 'transformChance'
      | 'movementBounds'
    >
  > &
    Pick<AutonomousBehaviorOptions, 'callbacks' | 'onReset' | 'onTransition'>;
  private readonly machine: CharacterBehaviorMachine;
  private readonly random: () => number;
  private target?: Point;
  private origin?: Point;
  private recoveryMs = 0;
  private manuallyPaused = false;
  private transitionCount = 0;
  private destroyed = false;
  private initialDelayRemaining: number;

  constructor(character: CharacterInstance, options: AutonomousBehaviorOptions = {}) {
    this.character = character;
    this.options = {
      initialDelayMs: validateDuration(options.initialDelayMs ?? 1_800, 'initialDelayMs'),
      restDurationMs: validateDuration(options.restDurationMs ?? 2_600, 'restDurationMs'),
      exploreDurationMs: validateDuration(options.exploreDurationMs ?? 1_200, 'exploreDurationMs'),
      gestureDurationMs: validateDuration(options.gestureDurationMs ?? 760, 'gestureDurationMs'),
      transformDurationMs: validateDuration(
        options.transformDurationMs ?? 680,
        'transformDurationMs',
      ),
      recoveryMs: validateDuration(options.recoveryMs ?? 1_000, 'recoveryMs'),
      priority: validateNumber(options.priority ?? DEFAULT_PRIORITY, 'priority'),
      transformChance: validateChance(options.transformChance ?? 0.72),
      movementBounds: validateBounds(options.movementBounds ?? DEFAULT_BOUNDS),
      callbacks: options.callbacks,
      onReset: options.onReset,
      onTransition: options.onTransition,
    };
    this.initialDelayRemaining = this.options.initialDelayMs;
    this.random = createRandom(options.seed ?? 0x5eed015);
    this.machine = new CharacterBehaviorMachine(character, this.createDefinition());
  }

  get snapshot(): AutonomousBehaviorSnapshot {
    const stateId = this.machine.snapshot.stateId as AutonomousBehaviorState;
    return {
      stateId,
      status: this.machine.snapshot.status,
      active: stateId !== 'rest' || this.machine.snapshot.elapsedMs > 0,
      recoveryMs: this.recoveryMs,
      priority: this.options.priority,
      transitionCount: this.transitionCount,
      target: this.target ? { ...this.target } : undefined,
    };
  }

  update(deltaMs: number): void {
    this.assertAlive();
    if (!Number.isFinite(deltaMs) || deltaMs < 0 || deltaMs > MAX_BEHAVIOR_DELTA_MS) {
      throw new Error(
        `Autonomy delta must be between 0 and ${MAX_BEHAVIOR_DELTA_MS} milliseconds.`,
      );
    }
    if (this.initialDelayRemaining > 0) {
      this.initialDelayRemaining = Math.max(0, this.initialDelayRemaining - deltaMs);
      return;
    }
    if (this.recoveryMs > 0) {
      this.recoveryMs = Math.max(0, this.recoveryMs - deltaMs);
      if (this.recoveryMs === 0 && !this.manuallyPaused) this.machine.resume();
      return;
    }
    this.machine.update(deltaMs);
  }

  pause(): void {
    this.assertAlive();
    this.manuallyPaused = true;
    this.machine.pause();
  }

  resume(): void {
    this.assertAlive();
    this.manuallyPaused = false;
    if (this.recoveryMs === 0) this.machine.resume();
  }

  interruptForInteraction(recoveryMs = this.options.recoveryMs): void {
    this.assertAlive();
    if (!Number.isFinite(recoveryMs) || recoveryMs < 0) {
      throw new Error('Autonomy recovery must be finite and non-negative.');
    }
    this.machine.cancel();
    this.machine.reset();
    this.options.onReset?.(this.character);
    this.recoveryMs = recoveryMs;
    if (recoveryMs === 0 && !this.manuallyPaused) this.machine.resume();
  }

  cancel(): void {
    this.assertAlive();
    this.machine.cancel();
    this.machine.reset();
    this.options.onReset?.(this.character);
    this.recoveryMs = 0;
    this.manuallyPaused = true;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.machine.destroy();
    this.options.onReset?.(this.character);
    this.target = undefined;
    this.origin = undefined;
    this.recoveryMs = 0;
    this.destroyed = true;
  }

  private createDefinition(): CharacterBehaviorDefinition {
    const states: CharacterBehaviorDefinition['states'] = (
      ['rest', 'explore', 'gesture', 'transform'] as const
    ).map((stateId) => ({
      id: stateId,
      actions: [
        {
          id: `${stateId}-autonomy-action`,
          onEnter: (context) => this.handleEnter(stateId, context.elapsedMs, context.deltaMs),
          onUpdate: (context) => this.handleUpdate(stateId, context.elapsedMs, context.deltaMs),
          onExit: (context) => this.handleExit(stateId, context.elapsedMs, context.deltaMs),
        },
      ],
      transitions: [{ afterMs: this.durationFor(stateId), target: nextState(stateId) }],
    }));
    return { initialState: 'rest', states };
  }

  private handleEnter(stateId: AutonomousBehaviorState, elapsedMs: number, deltaMs: number): void {
    if (stateId === 'explore') {
      this.origin = this.readBodyPosition();
      this.target = this.nextTarget();
    }
    if (stateId === 'transform' && this.random() > this.options.transformChance) return;
    this.options.callbacks?.[stateId]?.onEnter?.(this.context(stateId, elapsedMs, deltaMs, 0));
  }

  private handleUpdate(stateId: AutonomousBehaviorState, elapsedMs: number, deltaMs: number): void {
    const duration = this.durationFor(stateId);
    const progress = Math.min(elapsedMs / duration, 1);
    this.options.callbacks?.[stateId]?.onUpdate?.(
      this.context(stateId, elapsedMs, deltaMs, progress),
    );
  }

  private handleExit(stateId: AutonomousBehaviorState, elapsedMs: number, deltaMs: number): void {
    this.options.callbacks?.[stateId]?.onExit?.(this.context(stateId, elapsedMs, deltaMs, 1));
    const next = nextState(stateId);
    this.transitionCount += 1;
    this.options.onTransition?.(stateId, next);
  }

  private context(
    stateId: AutonomousBehaviorState,
    elapsedMs: number,
    deltaMs: number,
    progress: number,
  ): AutonomousBehaviorContext {
    return {
      character: this.character,
      stateId,
      elapsedMs,
      deltaMs,
      progress,
      origin: this.origin ? { ...this.origin } : undefined,
      target: this.target ? { ...this.target } : undefined,
    };
  }

  private durationFor(stateId: AutonomousBehaviorState): number {
    if (stateId === 'rest') return this.options.restDurationMs;
    if (stateId === 'explore') return this.options.exploreDurationMs;
    if (stateId === 'gesture') return this.options.gestureDurationMs;
    return this.options.transformDurationMs;
  }

  private readBodyPosition(): Point {
    const body = this.character.getPartSnapshot('body').transform;
    return { x: body.x, y: body.y };
  }

  private nextTarget(): Point {
    const bounds = this.options.movementBounds;
    return {
      x: bounds.minX + (bounds.maxX - bounds.minX) * this.random(),
      y: bounds.minY + (bounds.maxY - bounds.minY) * this.random(),
    };
  }

  private assertAlive(): void {
    if (this.destroyed) throw new Error('Character autonomy controller has been destroyed.');
  }
}

function validateDuration(value: number, name: string): number {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`${name} must be positive and finite.`);
  return value;
}

function validateNumber(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new Error(`${name} must be finite.`);
  return value;
}

function validateChance(value: number): number {
  if (!Number.isFinite(value) || value < 0 || value > 1)
    throw new Error('transformChance must be between 0 and 1.');
  return value;
}

function validateBounds(bounds: AutonomousMovementBounds): AutonomousMovementBounds {
  if (![bounds.minX, bounds.maxX, bounds.minY, bounds.maxY].every(Number.isFinite))
    throw new Error('Autonomy movement bounds must be finite.');
  if (bounds.minX >= bounds.maxX || bounds.minY >= bounds.maxY)
    throw new Error('Autonomy movement bounds must have increasing limits.');
  return { ...bounds };
}

function nextState(state: AutonomousBehaviorState): AutonomousBehaviorState {
  if (state === 'rest') return 'explore';
  if (state === 'explore') return 'gesture';
  if (state === 'gesture') return 'transform';
  return 'rest';
}

function createRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x1_0000_0000;
  };
}

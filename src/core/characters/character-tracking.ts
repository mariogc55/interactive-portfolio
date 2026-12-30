import type { CharacterInstance } from './character-builder';
import type {
  CharacterTrackingBinding,
  CharacterTrackingContext,
  CharacterTrackingOptions,
  CharacterTrackingSnapshot,
  CharacterTrackingStatus,
  CharacterTrackingTarget,
  TrackingPoint,
  TrackingVector,
} from './tracking-types';

const DEFAULT_SMOOTHING_MS = 120;
const DEFAULT_MAX_SPEED = 1_000;
const DEFAULT_MAX_DELTA_MS = 100;

type MutablePoint = { x: number; y: number };
type RotationBinding = Extract<CharacterTrackingBinding, { kind: 'rotation' }> & {
  baseRotation: number;
  currentRotation: number;
};
type PositionBinding = Extract<CharacterTrackingBinding, { kind: 'position' }> & {
  basePosition: MutablePoint;
  currentPosition: MutablePoint;
};

export class CharacterTrackingMachine {
  private readonly character: CharacterInstance;
  private readonly origin?: TrackingPoint | (() => TrackingPoint | undefined);
  private readonly smoothingMs: number;
  private readonly maxSpeed: number;
  private readonly approachDistance: number;
  private readonly deadZone: number;
  private readonly maxDeltaMs: number;
  private readonly onTargetAvailabilityChange?: (available: boolean) => void;
  private readonly rotationBindings: RotationBinding[];
  private readonly positionBindings: PositionBinding[];
  private target?: CharacterTrackingTarget;
  private targetAcquired = false;
  private targetAvailable = false;
  private status: CharacterTrackingStatus = 'running';
  private distance = 0;
  private position?: TrackingPoint;
  private velocity: TrackingVector = { x: 0, y: 0 };

  constructor(character: CharacterInstance, options: CharacterTrackingOptions) {
    validateOptions(options);
    this.character = character;
    this.origin = options.origin;
    this.smoothingMs = options.smoothingMs ?? DEFAULT_SMOOTHING_MS;
    this.maxSpeed = options.maxSpeed ?? DEFAULT_MAX_SPEED;
    this.approachDistance = options.approachDistance ?? 0;
    this.deadZone = options.deadZone ?? 0;
    this.maxDeltaMs = options.maxDeltaMs ?? DEFAULT_MAX_DELTA_MS;
    this.onTargetAvailabilityChange = options.onTargetAvailabilityChange;
    this.rotationBindings = [];
    this.positionBindings = [];

    for (const binding of options.bindings) {
      const snapshot = character.getPartSnapshot(binding.partId);
      if (binding.kind === 'rotation') {
        this.rotationBindings.push({
          ...binding,
          baseRotation: snapshot.transform.rotation,
          currentRotation: snapshot.transform.rotation,
        });
      } else {
        this.positionBindings.push({
          ...binding,
          basePosition: { x: snapshot.transform.x, y: snapshot.transform.y },
          currentPosition: { x: snapshot.transform.x, y: snapshot.transform.y },
        });
      }
    }
    if (options.target) this.acquireTarget(options.target);
  }

  get snapshot(): CharacterTrackingSnapshot {
    return {
      status: this.status,
      targetAcquired: this.targetAcquired,
      targetAvailable: this.targetAvailable,
      distance: this.distance,
      position: this.position ? { ...this.position } : undefined,
      velocity: { ...this.velocity },
    };
  }

  get context(): CharacterTrackingContext {
    return { character: this.character, snapshot: this.snapshot };
  }

  acquireTarget(target: CharacterTrackingTarget): void {
    this.assertAlive();
    validateTarget(target);
    this.target = target;
    this.targetAcquired = true;
  }

  releaseTarget(): void {
    this.assertAlive();
    this.target = undefined;
    this.targetAcquired = false;
    this.setTargetAvailability(false);
  }

  update(deltaMs: number): void {
    this.assertAlive();
    if (!Number.isFinite(deltaMs) || deltaMs < 0)
      throw new Error('Tracking delta must be finite and non-negative.');
    if (this.status !== 'running' || deltaMs === 0) return;
    const safeDeltaMs = Math.min(deltaMs, this.maxDeltaMs);

    const origin = resolveOrigin(this.origin);
    const targetPosition = this.target?.getPosition();
    if (targetPosition) validatePoint(targetPosition, 'Tracking target position');
    const available = Boolean(origin && targetPosition);
    this.setTargetAvailability(available);
    this.position = targetPosition ? { ...targetPosition } : undefined;

    const desiredOffset =
      available && origin && targetPosition
        ? { x: targetPosition.x - origin.x, y: targetPosition.y - origin.y }
        : { x: 0, y: 0 };
    const rawDistance = Math.hypot(desiredOffset.x, desiredOffset.y);
    this.distance = rawDistance;
    const shouldTrack = available && rawDistance > Math.max(this.deadZone, this.approachDistance);
    const progress = 1 - Math.exp(-safeDeltaMs / this.smoothingMs);
    const stepLimit = this.maxSpeed * (safeDeltaMs / 1000);

    for (const binding of this.rotationBindings) {
      const targetRotation = shouldTrack
        ? binding.baseRotation +
          clampAngle(
            Math.atan2(desiredOffset.y, desiredOffset.x) +
              (binding.angleOffset ?? 0) -
              binding.baseRotation,
            binding.maxRotation ?? Math.PI,
          )
        : binding.baseRotation;
      const maxStep = (binding.maxRotationSpeed ?? this.maxSpeed) * (safeDeltaMs / 1000);
      const next = moveTowards(
        binding.currentRotation,
        targetRotation,
        Math.min(maxStep, Math.abs(targetRotation - binding.currentRotation) * progress),
      );
      binding.currentRotation = next;
      this.character.setPartTransform(binding.partId, { rotation: next });
    }

    const totalVelocity = { x: 0, y: 0 };
    for (const binding of this.positionBindings) {
      const target = shouldTrack
        ? {
            x: binding.basePosition.x + clampOffset(desiredOffset.x, binding.maxOffset?.x),
            y: binding.basePosition.y + clampOffset(desiredOffset.y, binding.maxOffset?.y),
          }
        : binding.basePosition;
      const next = moveTowardsPoint(binding.currentPosition, target, stepLimit, progress);
      totalVelocity.x += (next.x - binding.currentPosition.x) / (safeDeltaMs / 1000);
      totalVelocity.y += (next.y - binding.currentPosition.y) / (safeDeltaMs / 1000);
      binding.currentPosition = next;
      this.character.setPartTransform(binding.partId, next);
    }
    this.velocity = this.positionBindings.length
      ? {
          x: totalVelocity.x / this.positionBindings.length,
          y: totalVelocity.y / this.positionBindings.length,
        }
      : { x: 0, y: 0 };
  }

  pause(): void {
    this.assertAlive();
    this.status = 'paused';
  }

  resume(): void {
    this.assertAlive();
    this.status = 'running';
  }

  cancel(): void {
    this.assertAlive();
    this.releaseTarget();
    this.status = 'paused';
  }

  destroy(): void {
    if (this.status === 'destroyed') return;
    this.target = undefined;
    this.targetAcquired = false;
    this.status = 'destroyed';
  }

  private setTargetAvailability(available: boolean): void {
    if (this.targetAvailable === available) return;
    this.targetAvailable = available;
    this.onTargetAvailabilityChange?.(available);
  }

  private assertAlive(): void {
    if (this.status === 'destroyed')
      throw new Error('Character tracking machine has been destroyed.');
  }
}

function validateOptions(options: CharacterTrackingOptions): void {
  if (!options || options.bindings.length === 0)
    throw new Error('Tracking requires at least one binding.');
  validatePositive(options.smoothingMs ?? DEFAULT_SMOOTHING_MS, 'smoothingMs');
  validateNonNegative(options.maxSpeed ?? DEFAULT_MAX_SPEED, 'maxSpeed');
  validateNonNegative(options.approachDistance ?? 0, 'approachDistance');
  validateNonNegative(options.deadZone ?? 0, 'deadZone');
  validatePositive(options.maxDeltaMs ?? DEFAULT_MAX_DELTA_MS, 'maxDeltaMs');
  const ids = new Set<string>();
  for (const binding of options.bindings) {
    if (!binding.partId.trim() || ids.has(binding.partId))
      throw new Error(`Invalid or duplicated tracking part "${binding.partId}".`);
    ids.add(binding.partId);
    if (binding.kind === 'rotation') {
      validateNonNegative(binding.maxRotation ?? Math.PI, 'maxRotation');
      validateNonNegative(binding.maxRotationSpeed ?? DEFAULT_MAX_SPEED, 'maxRotationSpeed');
      if (binding.angleOffset !== undefined && !Number.isFinite(binding.angleOffset))
        throw new Error('angleOffset must be finite.');
    } else if (binding.maxOffset) {
      validateNonNegative(binding.maxOffset.x, 'maxOffset.x');
      validateNonNegative(binding.maxOffset.y, 'maxOffset.y');
    }
  }
  if (options.origin && typeof options.origin !== 'function')
    validatePoint(options.origin, 'Tracking origin');
  if (options.target) validateTarget(options.target);
}

function validateTarget(target: CharacterTrackingTarget): void {
  if (!target || typeof target.getPosition !== 'function')
    throw new Error('Tracking target requires getPosition().');
}

function resolveOrigin(
  origin: TrackingPoint | (() => TrackingPoint | undefined) | undefined,
): TrackingPoint | undefined {
  const value = typeof origin === 'function' ? origin() : origin;
  if (value) validatePoint(value, 'Tracking origin');
  return value;
}

function validatePoint(point: TrackingPoint, name: string): void {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y))
    throw new Error(`${name} must contain finite values.`);
}

function validatePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`${name} must be positive and finite.`);
}

function validateNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0)
    throw new Error(`${name} must be non-negative and finite.`);
}

function clampAngle(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value));
}

function clampOffset(value: number, limit = Infinity): number {
  return Math.max(-limit, Math.min(limit, value));
}

function moveTowards(current: number, target: number, step: number): number {
  const distance = target - current;
  if (Math.abs(distance) <= step) return target;
  return current + Math.sign(distance) * step;
}

function moveTowardsPoint(
  current: MutablePoint,
  target: MutablePoint,
  maxStep: number,
  progress: number,
): MutablePoint {
  const desired = {
    x: current.x + (target.x - current.x) * progress,
    y: current.y + (target.y - current.y) * progress,
  };
  const delta = { x: desired.x - current.x, y: desired.y - current.y };
  const distance = Math.hypot(delta.x, delta.y);
  if (distance <= maxStep || distance === 0) return desired;
  const scale = maxStep / distance;
  return { x: current.x + delta.x * scale, y: current.y + delta.y * scale };
}

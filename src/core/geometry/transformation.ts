import type { Point } from './types';

export type GeometryContour = { readonly points: readonly Point[]; readonly closed?: boolean };
export type TransformationState =
  'idle' | 'running' | 'paused' | 'completed' | 'cancelled' | 'destroyed';
export type TransformationEasing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

export type GeometryTransformationOptions = {
  readonly durationMs: number;
  readonly easing?: TransformationEasing;
  readonly maxPoints?: number;
  readonly onUpdate?: (frame: GeometryTransformationFrame) => void;
  readonly onComplete?: () => void;
};

export type GeometryTransformationFrame = {
  readonly progress: number;
  readonly points: readonly Point[];
  readonly state: TransformationState;
};

export const MAX_TRANSFORMATION_POINTS = 2048;
export const MAX_TRANSFORMATION_DURATION_MS = 10 * 60 * 1000;

export class GeometryTransformation {
  private source: readonly Point[];
  private target: readonly Point[];
  private readonly easing: TransformationEasing;
  private readonly durationMs: number;
  private readonly onUpdate?: (frame: GeometryTransformationFrame) => void;
  private readonly onComplete?: () => void;
  private progressValue = 0;
  private stateValue: TransformationState = 'idle';
  private completionNotified = false;

  constructor(
    source: GeometryContour,
    target: GeometryContour,
    options: GeometryTransformationOptions,
  ) {
    validateOptions(options);
    const maxPoints = options.maxPoints ?? MAX_TRANSFORMATION_POINTS;
    if (!Number.isInteger(maxPoints) || maxPoints < 2 || maxPoints > MAX_TRANSFORMATION_POINTS) {
      throw new Error(
        `Transformation maxPoints must be an integer between 2 and ${MAX_TRANSFORMATION_POINTS}.`,
      );
    }
    const count = Math.min(Math.max(source.points.length, target.points.length), maxPoints);
    this.source = normalizeContour(source.points, Math.max(count, 3), source.closed ?? true);
    this.target = alignContour(
      this.source,
      normalizeContour(target.points, Math.max(count, 3), target.closed ?? true),
    );
    this.easing = options.easing ?? 'linear';
    this.durationMs = options.durationMs;
    this.onUpdate = options.onUpdate;
    this.onComplete = options.onComplete;
  }

  get state(): TransformationState {
    return this.stateValue;
  }
  get progress(): number {
    return this.progressValue;
  }
  get duration(): number {
    return this.durationMs;
  }

  start(): GeometryTransformationFrame {
    this.assertUsable();
    if (this.stateValue !== 'completed' && this.stateValue !== 'cancelled')
      this.stateValue = 'running';
    return this.emit();
  }

  pause(): GeometryTransformationFrame {
    this.assertUsable();
    if (this.stateValue === 'running') this.stateValue = 'paused';
    return this.frame();
  }

  resume(): GeometryTransformationFrame {
    this.assertUsable();
    if (this.stateValue === 'paused') this.stateValue = 'running';
    return this.frame();
  }

  advance(deltaMs: number): GeometryTransformationFrame {
    this.assertUsable();
    if (!Number.isFinite(deltaMs) || deltaMs < 0)
      throw new Error('Transformation delta must be finite and non-negative.');
    if (this.stateValue !== 'running') return this.frame();
    return this.seek(this.progressValue + deltaMs / this.durationMs);
  }

  seek(progress: number): GeometryTransformationFrame {
    this.assertUsable();
    if (!Number.isFinite(progress)) throw new Error('Transformation progress must be finite.');
    this.progressValue = clamp(progress);
    if (this.progressValue >= 1) {
      this.stateValue = 'completed';
      const frame = this.emit();
      if (!this.completionNotified) {
        this.completionNotified = true;
        this.onComplete?.();
      }
      return frame;
    }
    if (this.stateValue === 'completed') this.stateValue = 'paused';
    return this.emit();
  }

  reverse(): GeometryTransformationFrame {
    this.assertUsable();
    const previousSource = this.source;
    this.source = this.target;
    this.target = previousSource;
    this.progressValue = 1 - this.progressValue;
    this.stateValue = 'running';
    this.completionNotified = false;
    return this.emit();
  }

  cancel(): GeometryTransformationFrame {
    this.assertUsable();
    if (this.stateValue !== 'completed') this.stateValue = 'cancelled';
    return this.frame();
  }

  dispose(): void {
    this.stateValue = 'destroyed';
  }

  private frame(): GeometryTransformationFrame {
    return {
      progress: this.progressValue,
      points: interpolate(this.source, this.target, this.progressValue, this.easing),
      state: this.stateValue,
    };
  }

  private emit(): GeometryTransformationFrame {
    const frame = this.frame();
    this.onUpdate?.(frame);
    return frame;
  }

  private assertUsable(): void {
    if (this.stateValue === 'destroyed') throw new Error('Transformation has been destroyed.');
  }
}

export function normalizeContour(
  points: readonly Point[],
  sampleCount = points.length,
  closed = true,
): readonly Point[] {
  validateContour(points, closed);
  const vertices = removeClosingDuplicate(points);
  if (
    !Number.isInteger(sampleCount) ||
    sampleCount < (closed ? 3 : 2) ||
    sampleCount > MAX_TRANSFORMATION_POINTS
  )
    throw new Error('Contour sample count is outside operational limits.');
  const lengths = [0];
  for (let index = 1; index < vertices.length; index += 1)
    lengths.push(lengths[index - 1] + distance(vertices[index - 1], vertices[index]));
  if (closed) lengths.push(lengths[lengths.length - 1] + distance(vertices.at(-1)!, vertices[0]));
  const perimeter = lengths.at(-1)!;
  return Array.from({ length: sampleCount }, (_, index) =>
    sampleAt(
      vertices,
      lengths,
      (perimeter * index) / (closed ? sampleCount : sampleCount - 1),
      closed,
    ),
  );
}

function alignContour(source: readonly Point[], target: readonly Point[]): readonly Point[] {
  const centeredSource = center(source);
  let best = target;
  let bestCost = Infinity;
  for (const candidate of [target, [...target].reverse()]) {
    const centeredCandidate = center(candidate);
    for (let shift = 0; shift < candidate.length; shift += 1) {
      const cost = candidate.reduce((sum, _, index) => {
        const point = centeredCandidate[(index + shift) % candidate.length];
        const sourcePoint = centeredSource[index];
        return sum + (sourcePoint.x - point.x) ** 2 + (sourcePoint.y - point.y) ** 2;
      }, 0);
      if (cost < bestCost) {
        bestCost = cost;
        best = candidate.map((_, index) => candidate[(index + shift) % candidate.length]);
      }
    }
  }
  return best;
}

function sampleAt(
  points: readonly Point[],
  lengths: readonly number[],
  distanceAt: number,
  closed: boolean,
): Point {
  const total = lengths.at(-1)!;
  const distanceAtPoint = closed ? distanceAt % total : distanceAt;
  if (!closed && distanceAtPoint >= total) return { ...points.at(-1)! };
  for (let index = 1; index < lengths.length; index += 1) {
    if (distanceAtPoint <= lengths[index]) {
      const start = points[index - 1];
      const end = index < points.length ? points[index] : points[0];
      const segment = lengths[index] - lengths[index - 1];
      const ratio = segment === 0 ? 0 : (distanceAtPoint - lengths[index - 1]) / segment;
      return { x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio };
    }
  }
  return { ...points.at(-1)! };
}

function center(points: readonly Point[]): readonly Point[] {
  const centroid = points.reduce((sum, point) => ({ x: sum.x + point.x, y: sum.y + point.y }), {
    x: 0,
    y: 0,
  });
  return points.map((point) => ({
    x: point.x - centroid.x / points.length,
    y: point.y - centroid.y / points.length,
  }));
}
function interpolate(
  source: readonly Point[],
  target: readonly Point[],
  progress: number,
  easing: TransformationEasing,
): readonly Point[] {
  const eased = applyEasing(progress, easing);
  return source.map((point, index) => ({
    x: point.x + (target[index].x - point.x) * eased,
    y: point.y + (target[index].y - point.y) * eased,
  }));
}
function applyEasing(progress: number, easing: TransformationEasing): number {
  if (easing === 'ease-in') return progress ** 2;
  if (easing === 'ease-out') return 1 - (1 - progress) ** 2;
  if (easing === 'ease-in-out')
    return progress < 0.5 ? 2 * progress ** 2 : 1 - (-2 * progress + 2) ** 2 / 2;
  return progress;
}
function validateOptions(options: GeometryTransformationOptions): void {
  if (
    !Number.isFinite(options.durationMs) ||
    options.durationMs <= 0 ||
    options.durationMs > MAX_TRANSFORMATION_DURATION_MS
  )
    throw new Error(
      `Transformation duration must be between 0 and ${MAX_TRANSFORMATION_DURATION_MS} ms.`,
    );
}
function validateContour(points: readonly Point[], closed: boolean): void {
  if (
    points.length < (closed ? 3 : 2) ||
    !points.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
  )
    throw new Error('Transformation contours require finite points and enough vertices.');
  if (closed && Math.abs(signedArea(points)) < Number.EPSILON)
    throw new Error('Transformation contours cannot be degenerate.');
}
function removeClosingDuplicate(points: readonly Point[]): readonly Point[] {
  const first = points[0];
  const last = points.at(-1)!;
  return first.x === last.x && first.y === last.y ? points.slice(0, -1) : points;
}
function signedArea(points: readonly Point[]): number {
  return (
    points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length];
      return sum + point.x * next.y - next.x * point.y;
    }, 0) / 2
  );
}
function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}
function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

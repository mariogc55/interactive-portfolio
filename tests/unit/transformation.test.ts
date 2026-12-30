import { describe, expect, it, vi } from 'vitest';
import {
  GeometryTransformation,
  MAX_TRANSFORMATION_DURATION_MS,
  normalizeContour,
} from '../../src/core/geometry/transformation';

const square = [
  { x: -10, y: -10 },
  { x: 10, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];
const triangle = [
  { x: 0, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];

describe('GeometryTransformation', () => {
  it('remeshes different vertex counts and reaches the exact target', () => {
    const transformation = new GeometryTransformation(
      { points: square },
      { points: triangle },
      { durationMs: 1000 },
    );
    transformation.start();
    expect(transformation.advance(500).points).toHaveLength(4);
    const end = transformation.advance(500);
    expect(end.state).toBe('completed');
    expect([...end.points].sort(comparePoints)).toEqual(
      [...normalizeContour(triangle, 4)].sort(comparePoints),
    );
  });

  it('clamps progress, applies easing and preserves stable correspondence', () => {
    const update = vi.fn();
    const transformation = new GeometryTransformation(
      { points: square },
      { points: [...square].reverse() },
      { durationMs: 100, easing: 'ease-in-out', onUpdate: update },
    );
    transformation.start();
    expect(transformation.seek(-5).progress).toBe(0);
    expect(transformation.seek(0.25).progress).toBe(0.25);
    expect(transformation.seek(5).progress).toBe(1);
    expect(update).toHaveBeenCalled();
  });

  it('supports pause, cancellation, reversal and deterministic completion', () => {
    const complete = vi.fn();
    const transformation = new GeometryTransformation(
      { points: square },
      { points: triangle },
      { durationMs: 100, onComplete: complete },
    );
    transformation.start();
    transformation.pause();
    expect(transformation.advance(100).state).toBe('paused');
    transformation.resume();
    transformation.advance(40);
    expect(transformation.reverse().progress).toBeCloseTo(0.6);
    transformation.cancel();
    expect(transformation.advance(100).state).toBe('cancelled');
    expect(complete).not.toHaveBeenCalled();
  });

  it('rejects invalid, degenerate and unbounded configurations', () => {
    expect(
      () => new GeometryTransformation({ points: square }, { points: triangle }, { durationMs: 0 }),
    ).toThrow();
    expect(
      () =>
        new GeometryTransformation(
          { points: square },
          { points: triangle },
          { durationMs: MAX_TRANSFORMATION_DURATION_MS + 1 },
        ),
    ).toThrow();
    expect(() =>
      normalizeContour([
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ]),
    ).toThrow('degenerate');
    expect(() => normalizeContour(square, 2)).toThrow();
  });

  it('releases lifecycle state and rejects subsequent use', () => {
    const transformation = new GeometryTransformation(
      { points: square },
      { points: triangle },
      { durationMs: 100 },
    );
    transformation.dispose();
    expect(transformation.state).toBe('destroyed');
    expect(() => transformation.start()).toThrow('destroyed');
  });
});

function comparePoints(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return a.x - b.x || a.y - b.y;
}

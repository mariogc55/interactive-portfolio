import { describe, expect, it } from 'vitest';
import { createInitialComposition } from '../../src/core/geometry/composition';
import { validateGeometry } from '../../src/core/geometry/validation';
import type { GeometryPrimitive } from '../../src/core/geometry/types';

const baseTransform = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 } as const;
const baseStyle = {
  fill: 0xff7900,
  stroke: 0xff7900,
  strokeWidth: 2,
  opacity: 1,
  visible: true,
} as const;

describe('geometry models', () => {
  it('creates a valid reusable initial composition', () => {
    const composition = createInitialComposition();

    expect(composition).toHaveLength(1);
    expect(composition[0].kind).toBe('group');
    expect(validateGeometry(composition[0])).toEqual({ valid: true, errors: [] });
  });

  it('validates primitive dimensions and finite transforms', () => {
    const invalidCircle: GeometryPrimitive = {
      id: 'invalid-circle',
      kind: 'circle',
      radius: 0,
      transform: { ...baseTransform, x: Number.NaN },
      style: { ...baseStyle, opacity: 2 },
    };

    const result = validateGeometry(invalidCircle);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });

  it('validates polygon side count and line endpoints', () => {
    const invalidPolygon: GeometryPrimitive = {
      id: 'invalid-polygon',
      kind: 'polygon',
      sides: 2,
      radius: -1,
      transform: baseTransform,
      style: baseStyle,
    };
    const invalidLine: GeometryPrimitive = {
      id: 'invalid-line',
      kind: 'line',
      start: { x: 1, y: 1 },
      end: { x: 1, y: 1 },
      transform: baseTransform,
      style: baseStyle,
    };

    expect(validateGeometry(invalidPolygon).valid).toBe(false);
    expect(validateGeometry(invalidLine).valid).toBe(false);
  });
});

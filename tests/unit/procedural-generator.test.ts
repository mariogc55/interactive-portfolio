import { describe, expect, it } from 'vitest';
import {
  generateProceduralComposition,
  MAX_PROCEDURAL_ELEMENTS,
} from '../../src/core/procedural/procedural-generator';

const config = {
  id: 'test-composition',
  seed: 42,
  count: 4,
  primitive: 'circle' as const,
  distribution: 'random' as const,
  bounds: { width: 100, height: 80 },
  size: { min: 2, max: 6 },
  rotation: { min: 0, max: Math.PI },
  scale: { min: 0.8, max: 1.2 },
  style: { fill: 0xff7900, stroke: 0xff7900, strokeWidth: 1, opacity: 1, visible: true },
};

describe('procedural generator', () => {
  it('is deterministic for equal seeds and configurations', () => {
    expect(generateProceduralComposition(config)).toEqual(generateProceduralComposition(config));
  });

  it('varies controlled output when the seed changes', () => {
    const other = generateProceduralComposition({ ...config, seed: 43 });
    expect(other).not.toEqual(generateProceduralComposition(config));
  });

  it('supports ring and grid distributions with stable ids', () => {
    const ring = generateProceduralComposition({ ...config, distribution: 'ring' });
    const grid = generateProceduralComposition({ ...config, distribution: 'grid' });
    expect(ring.kind).toBe('group');
    expect(grid.kind).toBe('group');
    if (ring.kind === 'group' && grid.kind === 'group') {
      expect(ring.children).toHaveLength(4);
      expect(new Set(ring.children.map((child) => child.id)).size).toBe(4);
      expect(ring.children).not.toEqual(grid.children);
    }
  });

  it('rejects invalid and unbounded configurations', () => {
    expect(() => generateProceduralComposition({ ...config, count: 0 })).toThrow();
    expect(() =>
      generateProceduralComposition({ ...config, count: MAX_PROCEDURAL_ELEMENTS + 1 }),
    ).toThrow();
    expect(() => generateProceduralComposition({ ...config, seed: Number.NaN })).toThrow();
    expect(() =>
      generateProceduralComposition({ ...config, bounds: { width: 0, height: 10 } }),
    ).toThrow();
    expect(() => generateProceduralComposition({ ...config, size: { min: -1, max: 2 } })).toThrow();
  });
});

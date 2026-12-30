import type { GeometryNode, GeometryPrimitive, GeometryStyle } from '../geometry/types';

export type ProceduralDistribution = 'ring' | 'grid' | 'random';
export type ProceduralPrimitive = 'circle' | 'square' | 'triangle' | 'polygon';

export type ProceduralRange = {
  readonly min: number;
  readonly max: number;
};

export type ProceduralGenerationConfig = {
  readonly id: string;
  readonly seed: number;
  readonly count: number;
  readonly primitive: ProceduralPrimitive;
  readonly distribution: ProceduralDistribution;
  readonly bounds: { readonly width: number; readonly height: number };
  readonly size: ProceduralRange;
  readonly rotation?: ProceduralRange;
  readonly scale?: ProceduralRange;
  readonly style: GeometryStyle;
};

export const MAX_PROCEDURAL_ELEMENTS = 200;

export function generateProceduralComposition(config: ProceduralGenerationConfig): GeometryNode {
  validateConfig(config);
  const random = createSeededRandom(config.seed);
  const children = Array.from({ length: config.count }, (_, index) => {
    const position = getPosition(config, index, random);
    const size = between(config.size, random);
    const rotation = between(config.rotation ?? { min: 0, max: 0 }, random);
    const scale = between(config.scale ?? { min: 1, max: 1 }, random);
    return createPrimitive(config, index, position, size, rotation, scale);
  });

  return {
    id: config.id,
    kind: 'group',
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { opacity: 1, visible: true },
    children,
  };
}

function createPrimitive(
  config: ProceduralGenerationConfig,
  index: number,
  position: { readonly x: number; readonly y: number },
  size: number,
  rotation: number,
  scale: number,
): GeometryPrimitive {
  const transform = { x: position.x, y: position.y, rotation, scaleX: scale, scaleY: scale };
  const id = `${config.id}-element-${index}`;
  switch (config.primitive) {
    case 'circle':
      return { id, kind: 'circle', radius: size, transform, style: config.style };
    case 'square':
      return { id, kind: 'square', size, transform, style: config.style };
    case 'triangle':
      return {
        id,
        kind: 'triangle',
        vertices: [
          { x: 0, y: -size },
          { x: size * 0.86, y: size * 0.5 },
          { x: -size * 0.86, y: size * 0.5 },
        ],
        transform,
        style: config.style,
      };
    case 'polygon':
      return { id, kind: 'polygon', sides: 6, radius: size, transform, style: config.style };
  }
}

function getPosition(
  config: ProceduralGenerationConfig,
  index: number,
  random: () => number,
): { readonly x: number; readonly y: number } {
  const centerX = config.bounds.width / 2;
  const centerY = config.bounds.height / 2;
  switch (config.distribution) {
    case 'ring': {
      const angle = (index / config.count) * Math.PI * 2;
      const radius = Math.min(config.bounds.width, config.bounds.height) * 0.35;
      return { x: centerX + Math.cos(angle) * radius, y: centerY + Math.sin(angle) * radius };
    }
    case 'grid': {
      const columns = Math.ceil(Math.sqrt(config.count));
      const rows = Math.ceil(config.count / columns);
      return {
        x: ((index % columns) + 0.5) * (config.bounds.width / columns),
        y: (Math.floor(index / columns) + 0.5) * (config.bounds.height / rows),
      };
    }
    case 'random':
      return { x: random() * config.bounds.width, y: random() * config.bounds.height };
  }
}

function validateConfig(config: ProceduralGenerationConfig): void {
  if (!config.id.trim()) throw new Error('Procedural generation requires a non-empty id.');
  if (!Number.isInteger(config.seed))
    throw new Error('Procedural generation seed must be an integer.');
  if (
    !Number.isInteger(config.count) ||
    config.count < 1 ||
    config.count > MAX_PROCEDURAL_ELEMENTS
  ) {
    throw new Error(`Procedural element count must be between 1 and ${MAX_PROCEDURAL_ELEMENTS}.`);
  }
  if (!Number.isFinite(config.bounds.width) || !Number.isFinite(config.bounds.height)) {
    throw new Error('Procedural bounds must be finite.');
  }
  if (config.bounds.width <= 0 || config.bounds.height <= 0) {
    throw new Error('Procedural bounds must be positive.');
  }
  validateRange(config.size, 'size');
  if (config.rotation) validateRange(config.rotation, 'rotation');
  if (config.scale) validateRange(config.scale, 'scale');
}

function validateRange(range: ProceduralRange, name: string): void {
  if (!Number.isFinite(range.min) || !Number.isFinite(range.max) || range.min > range.max) {
    throw new Error(`Procedural ${name} range must contain finite ordered values.`);
  }
  if (name === 'size' && range.min <= 0) throw new Error('Procedural size must be positive.');
  if (name === 'scale' && range.min <= 0) throw new Error('Procedural scale must be positive.');
}

function between(range: ProceduralRange, random: () => number): number {
  return range.min + (range.max - range.min) * random();
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

import type { GeometryNode, GeometryPrimitive, GeometryStyle } from '../geometry/types';

export type ParticleId = string;
export type ParticlePrimitive = 'circle' | 'square' | 'triangle' | 'polygon';

export type ParticleRange = { readonly min: number; readonly max: number };

export type ParticleEmitterConfig = {
  readonly id: string;
  readonly primitive: ParticlePrimitive;
  readonly maxParticles: number;
  readonly lifetimeMs: ParticleRange;
  readonly speed: ParticleRange;
  readonly directionRadians: ParticleRange;
  readonly size: ParticleRange;
  readonly rotationSpeed: ParticleRange;
  readonly style: GeometryStyle;
  readonly seed?: number;
};

export type ParticleOrigin = { readonly x: number; readonly y: number };

export type ParticleState = {
  readonly id: ParticleId;
  readonly emitterId: string;
  readonly primitive: ParticlePrimitive;
  readonly x: number;
  readonly y: number;
  readonly velocityX: number;
  readonly velocityY: number;
  readonly rotation: number;
  readonly rotationSpeed: number;
  readonly size: number;
  readonly opacity: number;
  readonly ageMs: number;
  readonly lifetimeMs: number;
  readonly style: GeometryStyle;
};

export const MAX_PARTICLE_POOL_SIZE = 500;

type MutableParticle = Omit<ParticleState, 'id' | 'emitterId' | 'primitive' | 'style'> & {
  readonly id: ParticleId;
  readonly emitterId: string;
  readonly primitive: ParticlePrimitive;
  readonly style: GeometryStyle;
};

type Emitter = {
  readonly config: ParticleEmitterConfig;
  budget: number;
  readonly random: () => number;
};

export class ParticleSystem {
  private readonly pool: Array<MutableParticle | undefined>;
  private readonly emitters = new Map<string, Emitter>();
  private destroyed = false;

  constructor(maxPoolSize = 24) {
    if (!Number.isInteger(maxPoolSize) || maxPoolSize < 1 || maxPoolSize > MAX_PARTICLE_POOL_SIZE) {
      throw new Error(`Particle pool size must be between 1 and ${MAX_PARTICLE_POOL_SIZE}.`);
    }
    this.pool = Array.from({ length: maxPoolSize });
  }

  registerEmitter(config: ParticleEmitterConfig): void {
    assertEmitterConfig(config);
    if (this.emitters.has(config.id)) {
      throw new Error(`Particle emitter "${config.id}" is already registered.`);
    }
    this.emitters.set(config.id, {
      config,
      budget: config.maxParticles,
      random: createRandom(config.seed ?? hashSeed(config.id)),
    });
  }

  setEmitterBudget(emitterId: string, budget: number): void {
    const emitter = this.getEmitter(emitterId);
    if (!Number.isInteger(budget) || budget < 0) {
      throw new Error('Particle emitter budget must be a non-negative integer.');
    }
    emitter.budget = Math.min(budget, emitter.config.maxParticles);
    const active = this.pool.filter((particle) => particle?.emitterId === emitterId);
    for (const particle of active.slice(emitter.budget)) {
      this.release(particle?.id);
    }
  }

  emit(emitterId: string, count: number, origin: ParticleOrigin): readonly ParticleId[] {
    this.assertAlive();
    const emitter = this.getEmitter(emitterId);
    if (!Number.isInteger(count) || count < 0) {
      throw new Error('Particle emission count must be a non-negative integer.');
    }
    if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y)) {
      throw new Error('Particle origin must be finite.');
    }
    const activeCount = this.pool.filter((particle) => particle?.emitterId === emitterId).length;
    const available = Math.max(emitter.budget - activeCount, 0);
    const emitted: ParticleId[] = [];
    for (let index = 0; index < Math.min(count, available); index += 1) {
      const slot = this.pool.findIndex((particle) => particle === undefined);
      if (slot < 0) break;
      const direction = between(emitter.config.directionRadians, emitter.random);
      const speed = between(emitter.config.speed, emitter.random);
      this.pool[slot] = {
        id: `particle-${slot}`,
        emitterId,
        primitive: emitter.config.primitive,
        x: origin.x,
        y: origin.y,
        velocityX: Math.cos(direction) * speed,
        velocityY: Math.sin(direction) * speed,
        rotation: 0,
        rotationSpeed: between(emitter.config.rotationSpeed, emitter.random),
        size: between(emitter.config.size, emitter.random),
        opacity: emitter.config.style.opacity,
        ageMs: 0,
        lifetimeMs: between(emitter.config.lifetimeMs, emitter.random),
        style: emitter.config.style,
      };
      emitted.push(`particle-${slot}`);
    }
    return emitted;
  }

  update(deltaMs: number): boolean {
    this.assertAlive();
    if (!Number.isFinite(deltaMs) || deltaMs < 0) {
      throw new Error('Particle delta time must be finite and non-negative.');
    }
    const delta = Math.min(deltaMs, 100);
    let changed = false;
    for (let index = 0; index < this.pool.length; index += 1) {
      const particle = this.pool[index];
      if (!particle) continue;
      const ageMs = particle.ageMs + delta;
      if (ageMs >= particle.lifetimeMs) {
        this.pool[index] = undefined;
        changed = true;
        continue;
      }
      this.pool[index] = {
        ...particle,
        x: particle.x + particle.velocityX * (delta / 1000),
        y: particle.y + particle.velocityY * (delta / 1000),
        rotation: particle.rotation + particle.rotationSpeed * (delta / 1000),
        opacity: particle.style.opacity * (1 - ageMs / particle.lifetimeMs),
        ageMs,
      };
      changed = true;
    }
    return changed;
  }

  getActiveParticles(): readonly ParticleState[] {
    return this.pool.filter((particle): particle is MutableParticle => Boolean(particle));
  }

  getGeometryNodes(): readonly GeometryNode[] {
    return this.pool.map((particle, index) =>
      particle ? particleToGeometry(particle) : inactiveParticleGeometry(`particle-${index}`),
    );
  }

  release(particleId?: ParticleId): boolean {
    if (particleId === undefined) return false;
    const index = this.pool.findIndex((particle) => particle?.id === particleId);
    if (index < 0) return false;
    this.pool[index] = undefined;
    return true;
  }

  clear(): void {
    this.pool.fill(undefined);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.clear();
    this.emitters.clear();
    this.destroyed = true;
  }

  private getEmitter(emitterId: string): Emitter {
    const emitter = this.emitters.get(emitterId);
    if (!emitter) throw new Error(`Particle emitter "${emitterId}" does not exist.`);
    return emitter;
  }

  private assertAlive(): void {
    if (this.destroyed) throw new Error('Particle system has been destroyed.');
  }
}

function particleToGeometry(particle: MutableParticle): GeometryPrimitive {
  const transform = {
    x: particle.x,
    y: particle.y,
    rotation: particle.rotation,
    scaleX: 1,
    scaleY: 1,
  };
  const style = { ...particle.style, opacity: Math.max(0, particle.opacity), visible: true };
  if (particle.primitive === 'circle')
    return { id: particle.id, kind: 'circle', radius: particle.size, transform, style };
  if (particle.primitive === 'square')
    return { id: particle.id, kind: 'square', size: particle.size, transform, style };
  if (particle.primitive === 'polygon')
    return { id: particle.id, kind: 'polygon', sides: 6, radius: particle.size, transform, style };
  return {
    id: particle.id,
    kind: 'triangle',
    vertices: [
      { x: 0, y: -particle.size },
      { x: particle.size * 0.86, y: particle.size * 0.5 },
      { x: -particle.size * 0.86, y: particle.size * 0.5 },
    ],
    transform,
    style,
  };
}

function inactiveParticleGeometry(id: string): GeometryPrimitive {
  return {
    id,
    kind: 'circle',
    radius: 1,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill: 0xff7900, stroke: 0xff7900, strokeWidth: 0, opacity: 0, visible: false },
  };
}

function assertEmitterConfig(config: ParticleEmitterConfig): void {
  if (!config.id.trim()) throw new Error('Particle emitter requires a non-empty id.');
  if (!Number.isInteger(config.maxParticles) || config.maxParticles < 1)
    throw new Error('Particle emitter maxParticles must be positive.');
  validateRange(config.lifetimeMs, 'lifetime');
  validateRange(config.speed, 'speed');
  validateRange(config.directionRadians, 'direction');
  validateRange(config.size, 'size');
  validateRange(config.rotationSpeed, 'rotationSpeed');
}

function validateRange(range: ParticleRange, name: string): void {
  const allowsNegative = name === 'direction' || name === 'rotationSpeed';
  if (
    !Number.isFinite(range.min) ||
    !Number.isFinite(range.max) ||
    (!allowsNegative && range.min < 0) ||
    range.min > range.max
  ) {
    throw new Error(`Particle ${name} range is invalid.`);
  }
}

function between(range: ParticleRange, random: () => number): number {
  return range.min + (range.max - range.min) * random();
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (const character of value) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

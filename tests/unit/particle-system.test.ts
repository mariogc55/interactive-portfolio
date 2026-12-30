import { describe, expect, it } from 'vitest';
import { ParticleSystem } from '../../src/core/particles/particle-system';

const emitter = {
  id: 'burst',
  primitive: 'circle' as const,
  maxParticles: 4,
  lifetimeMs: { min: 100, max: 100 },
  speed: { min: 10, max: 10 },
  directionRadians: { min: 0, max: 0 },
  size: { min: 2, max: 2 },
  rotationSpeed: { min: 0, max: 0 },
  style: { fill: 0xff7900, stroke: 0xff7900, strokeWidth: 1, opacity: 1, visible: true },
  seed: 7,
};

describe('ParticleSystem', () => {
  it('emits, updates, expires and reuses finite pool slots', () => {
    const system = new ParticleSystem(4);
    system.registerEmitter(emitter);
    expect(system.emit('burst', 4, { x: 0, y: 0 })).toHaveLength(4);
    expect(system.emit('burst', 1, { x: 0, y: 0 })).toHaveLength(0);
    system.update(50);
    expect(system.getActiveParticles()).toHaveLength(4);
    expect(system.getActiveParticles()[0].x).toBeCloseTo(0.5);
    system.update(50);
    expect(system.getActiveParticles()).toHaveLength(0);
    expect(system.emit('burst', 1, { x: 2, y: 3 })).toHaveLength(1);
  });

  it('clamps excessive deltas and releases particles explicitly', () => {
    const system = new ParticleSystem(2);
    system.registerEmitter(emitter);
    const [particleId] = system.emit('burst', 1, { x: 0, y: 0 });
    system.update(10_000);
    expect(system.getActiveParticles()).toHaveLength(0);
    expect(system.release(particleId)).toBe(false);
  });

  it('rejects invalid budgets and emitter configurations', () => {
    const system = new ParticleSystem(2);
    expect(() => system.registerEmitter({ ...emitter, maxParticles: 0 })).toThrow();
    system.registerEmitter(emitter);
    expect(() => system.setEmitterBudget('burst', -1)).toThrow();
    expect(() => system.emit('burst', -1, { x: 0, y: 0 })).toThrow();
    expect(() => system.emit('burst', 1, { x: Number.NaN, y: 0 })).toThrow();
  });

  it('provides stable geometry ids and cleans up on destroy', () => {
    const system = new ParticleSystem(2);
    system.registerEmitter(emitter);
    system.emit('burst', 1, { x: 4, y: 5 });
    expect(system.getGeometryNodes()).toHaveLength(2);
    expect(system.getGeometryNodes()[0].id).toBe('particle-0');
    system.destroy();
    expect(system.getActiveParticles()).toHaveLength(0);
    expect(() => system.update(16)).toThrow('destroyed');
  });
});

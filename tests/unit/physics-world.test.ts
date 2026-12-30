import { describe, expect, it } from 'vitest';
import { applyPhysicsPosition } from '../../src/core/physics/physics-geometry-binding';
import { PhysicsWorld } from '../../src/core/physics/physics-world';

const circle = (id: string, x: number, y: number, extra: Record<string, unknown> = {}) => ({
  id,
  shape: { kind: 'circle' as const, radius: 1 },
  position: { x, y },
  ...extra,
});

describe('PhysicsWorld', () => {
  it('creates, updates and removes bounded dynamic and static bodies', () => {
    const world = new PhysicsWorld({
      gravity: { x: 0, y: 10 },
      fixedTimeStepMs: 10,
      maxSubSteps: 10,
    });
    const dynamic = world.addBody(circle('dynamic', 0, 0));
    const fixed = world.addBody(circle('fixed', 2, 0, { static: true }));

    const result = world.update(30);

    expect(result.substeps).toBe(3);
    expect(dynamic.position.y).toBeGreaterThan(0);
    expect(fixed.velocity).toEqual({ x: 0, y: 0 });
    expect(world.removeBody('fixed')).toBe(true);
    expect(world.size).toBe(1);
  });

  it('applies forces, impulses, gravity and damping in fixed steps', () => {
    const world = new PhysicsWorld({
      gravity: { x: 0, y: 0 },
      fixedTimeStepMs: 10,
      maxSubSteps: 10,
    });
    const body = world.addBody(circle('body', 0, 0, { mass: 2, damping: 1 }));
    body.applyForce({ x: 20, y: 0 });
    body.applyImpulse({ x: 2, y: 0 });

    world.update(10);

    expect(body.velocity.x).toBeGreaterThan(0.9);
    expect(body.position.x).toBeGreaterThan(0);
  });

  it('resolves circle collisions and static boundary rebounds', () => {
    const world = new PhysicsWorld({
      gravity: { x: 0, y: 0 },
      bounds: { x: 0, y: 0, width: 10, height: 10 },
      fixedTimeStepMs: 10,
      maxSubSteps: 10,
    });
    const moving = world.addBody(
      circle('moving', 7, 5, { velocity: { x: 10, y: 0 }, restitution: 1 }),
    );
    world.addBody(circle('obstacle', 9, 5, { static: true, restitution: 1 }));

    world.update(10);

    expect(moving.velocity.x).toBeLessThan(0);
    expect(moving.position.x).toBeLessThanOrEqual(9);
  });

  it('supports attraction and repulsion without affecting static bodies', () => {
    const world = new PhysicsWorld({
      gravity: { x: 0, y: 0 },
      fixedTimeStepMs: 10,
      maxSubSteps: 10,
    });
    const attracted = world.addBody(circle('attracted', 5, 0));
    const repelled = world.addBody(circle('repelled', -5, 0));
    world.addBody(circle('static', 1, 1, { static: true }));

    world.applyRadialForce({ origin: { x: 0, y: 0 }, radius: 10, strength: 100, mode: 'attract' });
    world.applyRadialForce({ origin: { x: 0, y: 0 }, radius: 10, strength: 100, mode: 'repel' });
    world.update(10);

    expect(attracted.velocity.x).toBeCloseTo(0);
    expect(repelled.velocity.x).toBeCloseTo(0);
  });

  it('clamps large deltas, prevents accumulation and supports pause recovery', () => {
    const world = new PhysicsWorld({
      gravity: { x: 0, y: 10 },
      fixedTimeStepMs: 10,
      maxSubSteps: 2,
      maxDeltaMs: 25,
    });
    const body = world.addBody(circle('body', 0, 0));
    const result = world.update(1000);
    expect(result.substeps).toBe(2);
    expect(result.accumulatorMs).toBe(0);
    world.pause();
    const pausedY = body.position.y;
    world.update(100);
    expect(body.position.y).toBe(pausedY);
    world.resume();
    world.update(10);
    expect(body.position.y).toBeGreaterThan(pausedY);
  });

  it('produces the same fixed-step result for equivalent update intervals', () => {
    const first = new PhysicsWorld({
      gravity: { x: 0, y: 10 },
      fixedTimeStepMs: 10,
      maxSubSteps: 20,
    });
    const second = new PhysicsWorld({
      gravity: { x: 0, y: 10 },
      fixedTimeStepMs: 10,
      maxSubSteps: 20,
    });
    const firstBody = first.addBody(circle('body', 0, 0));
    const secondBody = second.addBody(circle('body', 0, 0));

    for (let index = 0; index < 10; index += 1) first.update(10);
    second.update(100);

    expect(secondBody.position.x).toBeCloseTo(firstBody.position.x);
    expect(secondBody.position.y).toBeCloseTo(firstBody.position.y);
    expect(secondBody.velocity.y).toBeCloseTo(firstBody.velocity.y);
  });

  it('validates limits and releases all resources on destruction', () => {
    const world = new PhysicsWorld({ maxBodies: 1 });
    world.addBody(circle('body', 0, 0));
    expect(() => world.addBody(circle('other', 0, 0))).toThrow('cannot contain');
    const invalidIdWorld = new PhysicsWorld();
    expect(() => invalidIdWorld.addBody(circle('', 0, 0))).toThrow('non-empty');
    expect(() => new PhysicsWorld({ fixedTimeStepMs: 0 })).toThrow();
    world.destroy();
    expect(() => world.update(10)).toThrow('destroyed');
    expect(() => world.clear()).toThrow('destroyed');
  });

  it('binds only position to geometry and preserves transform ownership', () => {
    const world = new PhysicsWorld({ gravity: { x: 0, y: 0 } });
    const body = world.addBody(circle('shape', 12, 18));
    const node = {
      id: 'shape',
      kind: 'circle' as const,
      radius: 5,
      transform: { x: 0, y: 0, rotation: 1.2, scaleX: 2, scaleY: 3 },
      style: { fill: 0xff7900, stroke: 0xff7900, strokeWidth: 1, opacity: 1, visible: true },
    };
    const result = applyPhysicsPosition(body, node);
    expect(result.transform).toEqual({ x: 12, y: 18, rotation: 1.2, scaleX: 2, scaleY: 3 });
    expect(() => applyPhysicsPosition(body, { ...node, id: 'other' })).toThrow('cannot control');
  });
});

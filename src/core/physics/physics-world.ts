import type {
  PhysicsBodyDefinition,
  PhysicsBodyId,
  PhysicsBodySnapshot,
  PhysicsBounds,
  PhysicsShape,
  PhysicsUpdateResult,
  PhysicsWorldOptions,
  RadialForce,
  Vector2,
} from './physics-types';

export const MAX_PHYSICS_BODIES = 200;
export const DEFAULT_FIXED_TIME_STEP_MS = 1000 / 60;
export const DEFAULT_MAX_SUBSTEPS = 5;
export const DEFAULT_MAX_DELTA_MS = 100;

type MutableVector = { x: number; y: number };

export class PhysicsBody {
  readonly id: PhysicsBodyId;
  readonly shape: PhysicsShape;
  readonly mass: number;
  readonly static: boolean;
  readonly restitution: number;
  readonly friction: number;
  readonly damping: number;
  readonly gravityScale: number;
  readonly position: MutableVector;
  readonly velocity: MutableVector;
  readonly acceleration: MutableVector;
  private readonly force: MutableVector = { x: 0, y: 0 };
  private activeValue: boolean;

  constructor(definition: PhysicsBodyDefinition, defaults: PhysicsDefaults) {
    validateBodyDefinition(definition);
    this.id = definition.id;
    this.shape = definition.shape;
    this.static = definition.static ?? false;
    this.mass = this.static ? Infinity : (definition.mass ?? 1);
    this.restitution = definition.restitution ?? defaults.restitution;
    this.friction = definition.friction ?? defaults.friction;
    this.damping = definition.damping ?? defaults.damping;
    this.gravityScale = definition.gravityScale ?? 1;
    this.position = { ...definition.position };
    this.velocity = { x: definition.velocity?.x ?? 0, y: definition.velocity?.y ?? 0 };
    this.acceleration = { x: definition.acceleration?.x ?? 0, y: definition.acceleration?.y ?? 0 };
    this.activeValue = definition.active ?? true;
    validateFiniteVector(this.position, 'position');
    validateFiniteVector(this.velocity, 'velocity');
    validateFiniteVector(this.acceleration, 'acceleration');
  }

  get active(): boolean {
    return this.activeValue;
  }
  get inverseMass(): number {
    return this.static ? 0 : 1 / this.mass;
  }

  applyForce(force: Vector2): void {
    validateFiniteVector(force, 'force');
    if (this.static || !this.activeValue) return;
    this.force.x += force.x;
    this.force.y += force.y;
  }

  applyImpulse(impulse: Vector2): void {
    validateFiniteVector(impulse, 'impulse');
    if (this.static || !this.activeValue) return;
    this.velocity.x += impulse.x * this.inverseMass;
    this.velocity.y += impulse.y * this.inverseMass;
  }

  setActive(active: boolean): void {
    this.activeValue = active;
  }

  snapshot(): PhysicsBodySnapshot {
    return {
      id: this.id,
      shape: this.shape,
      position: { ...this.position },
      velocity: { ...this.velocity },
      acceleration: { ...this.acceleration },
      mass: this.mass,
      static: this.static,
      active: this.activeValue,
    };
  }

  integrate(dtSeconds: number, gravity: Vector2): void {
    if (this.static || !this.activeValue) return;
    const accelerationX =
      this.acceleration.x + gravity.x * this.gravityScale + this.force.x * this.inverseMass;
    const accelerationY =
      this.acceleration.y + gravity.y * this.gravityScale + this.force.y * this.inverseMass;
    this.velocity.x += accelerationX * dtSeconds;
    this.velocity.y += accelerationY * dtSeconds;
    const damping = Math.max(0, 1 - this.damping * dtSeconds);
    this.velocity.x *= damping;
    this.velocity.y *= damping;
    this.position.x += this.velocity.x * dtSeconds;
    this.position.y += this.velocity.y * dtSeconds;
    this.force.x = 0;
    this.force.y = 0;
  }
}

type PhysicsDefaults = { restitution: number; friction: number; damping: number };

export class PhysicsWorld {
  private readonly bodies = new Map<PhysicsBodyId, PhysicsBody>();
  private readonly gravity: Vector2;
  private readonly bounds?: PhysicsBounds;
  private readonly fixedTimeStepMs: number;
  private readonly maxSubSteps: number;
  private readonly maxDeltaMs: number;
  private readonly maxBodies: number;
  private readonly defaults: PhysicsDefaults;
  private accumulatorMs = 0;
  private pausedValue = false;
  private destroyed = false;

  constructor(options: PhysicsWorldOptions = {}) {
    this.gravity = validateVector(options.gravity ?? { x: 0, y: 980 }, 'gravity');
    this.bounds = options.bounds ? validateBounds(options.bounds) : undefined;
    this.fixedTimeStepMs = validatePositive(
      options.fixedTimeStepMs ?? DEFAULT_FIXED_TIME_STEP_MS,
      'fixedTimeStepMs',
    );
    this.maxSubSteps = validateInteger(
      options.maxSubSteps ?? DEFAULT_MAX_SUBSTEPS,
      1,
      20,
      'maxSubSteps',
    );
    this.maxDeltaMs = validatePositive(options.maxDeltaMs ?? DEFAULT_MAX_DELTA_MS, 'maxDeltaMs');
    this.maxBodies = validateInteger(
      options.maxBodies ?? MAX_PHYSICS_BODIES,
      1,
      MAX_PHYSICS_BODIES,
      'maxBodies',
    );
    this.defaults = {
      restitution: validateRange(options.defaultRestitution ?? 0.5, 0, 1, 'defaultRestitution'),
      friction: validateRange(options.defaultFriction ?? 0.2, 0, 1, 'defaultFriction'),
      damping: validateRange(options.defaultDamping ?? 0, 0, 100, 'defaultDamping'),
    };
  }

  get size(): number {
    return this.bodies.size;
  }
  get paused(): boolean {
    return this.pausedValue;
  }

  addBody(definition: PhysicsBodyDefinition): PhysicsBody {
    this.assertAlive();
    if (this.bodies.has(definition.id))
      throw new Error(`Physics body "${definition.id}" already exists.`);
    if (this.bodies.size >= this.maxBodies)
      throw new Error(`Physics world cannot contain more than ${this.maxBodies} bodies.`);
    const body = new PhysicsBody(definition, this.defaults);
    this.bodies.set(body.id, body);
    return body;
  }

  getBody(id: PhysicsBodyId): PhysicsBody | undefined {
    return this.bodies.get(id);
  }
  removeBody(id: PhysicsBodyId): boolean {
    this.assertAlive();
    return this.bodies.delete(id);
  }
  getSnapshots(): readonly PhysicsBodySnapshot[] {
    return [...this.bodies.values()].map((body) => body.snapshot());
  }

  applyRadialForce(force: RadialForce): void {
    this.assertAlive();
    validateFiniteVector(force.origin, 'radial force origin');
    validatePositive(force.radius, 'radial force radius');
    if (!Number.isFinite(force.strength)) throw new Error('Radial force strength must be finite.');
    for (const body of this.bodies.values()) {
      if (body.static || !body.active) continue;
      const dx = force.origin.x - body.position.x;
      const dy = force.origin.y - body.position.y;
      const distance = Math.hypot(dx, dy);
      if (distance === 0 || distance > force.radius) continue;
      const direction = force.mode === 'attract' ? 1 : -1;
      const magnitude = force.strength * (1 - distance / force.radius);
      body.applyForce({
        x: (dx / distance) * magnitude * direction,
        y: (dy / distance) * magnitude * direction,
      });
    }
  }

  update(deltaMs: number): PhysicsUpdateResult {
    this.assertAlive();
    if (!Number.isFinite(deltaMs) || deltaMs < 0)
      throw new Error('Physics delta must be finite and non-negative.');
    if (this.pausedValue) return this.result(0, 0);
    const clampedDelta = Math.min(deltaMs, this.maxDeltaMs);
    this.accumulatorMs = Math.min(
      this.accumulatorMs + clampedDelta,
      this.fixedTimeStepMs * this.maxSubSteps,
    );
    let substeps = 0;
    while (this.accumulatorMs >= this.fixedTimeStepMs && substeps < this.maxSubSteps) {
      this.step(this.fixedTimeStepMs / 1000);
      this.accumulatorMs -= this.fixedTimeStepMs;
      substeps += 1;
    }
    if (substeps === this.maxSubSteps && this.accumulatorMs >= this.fixedTimeStepMs)
      this.accumulatorMs = 0;
    return this.result(substeps * this.fixedTimeStepMs, substeps);
  }

  pause(): void {
    this.assertAlive();
    this.pausedValue = true;
  }
  resume(): void {
    this.assertAlive();
    this.pausedValue = false;
    this.accumulatorMs = 0;
  }
  clear(): void {
    this.assertAlive();
    this.bodies.clear();
    this.accumulatorMs = 0;
  }
  destroy(): void {
    if (this.destroyed) return;
    this.clear();
    this.destroyed = true;
  }

  private step(dtSeconds: number): void {
    for (const body of this.bodies.values()) body.integrate(dtSeconds, this.gravity);
    for (const body of this.bodies.values())
      if (this.bounds && body.active) resolveBounds(body, this.bounds);
    const activeBodies = [...this.bodies.values()].filter((body) => body.active);
    for (let first = 0; first < activeBodies.length; first += 1) {
      for (let second = first + 1; second < activeBodies.length; second += 1)
        resolveCollision(activeBodies[first], activeBodies[second]);
    }
  }

  private result(simulatedMs: number, substeps: number): PhysicsUpdateResult {
    return {
      simulatedMs,
      substeps,
      accumulatorMs: this.accumulatorMs,
      activeBodies: [...this.bodies.values()].filter((body) => body.active).length,
    };
  }
  private assertAlive(): void {
    if (this.destroyed) throw new Error('Physics world has been destroyed.');
  }
}

function resolveBounds(body: PhysicsBody, bounds: PhysicsBounds): void {
  if (body.static) return;
  const halfWidth = body.shape.kind === 'circle' ? body.shape.radius : body.shape.width / 2;
  const halfHeight = body.shape.kind === 'circle' ? body.shape.radius : body.shape.height / 2;
  const minX = bounds.x + halfWidth;
  const maxX = bounds.x + bounds.width - halfWidth;
  const minY = bounds.y + halfHeight;
  const maxY = bounds.y + bounds.height - halfHeight;
  if (body.position.x < minX) {
    body.position.x = minX;
    body.velocity.x = Math.abs(body.velocity.x) * body.restitution;
  }
  if (body.position.x > maxX) {
    body.position.x = maxX;
    body.velocity.x = -Math.abs(body.velocity.x) * body.restitution;
  }
  if (body.position.y < minY) {
    body.position.y = minY;
    body.velocity.y = Math.abs(body.velocity.y) * body.restitution;
  }
  if (body.position.y > maxY) {
    body.position.y = maxY;
    body.velocity.y = -Math.abs(body.velocity.y) * body.restitution;
  }
}

function resolveCollision(first: PhysicsBody, second: PhysicsBody): void {
  if (first.static && second.static) return;
  const collision = detectCollision(first, second);
  if (!collision) return;
  const inverseMass = first.inverseMass + second.inverseMass;
  if (inverseMass === 0) return;
  const relativeVelocity = {
    x: second.velocity.x - first.velocity.x,
    y: second.velocity.y - first.velocity.y,
  };
  const velocityAlongNormal =
    relativeVelocity.x * collision.normal.x + relativeVelocity.y * collision.normal.y;
  if (velocityAlongNormal < 0) {
    const restitution = Math.min(first.restitution, second.restitution);
    const impulseMagnitude = (-(1 + restitution) * velocityAlongNormal) / inverseMass;
    const impulse = {
      x: collision.normal.x * impulseMagnitude,
      y: collision.normal.y * impulseMagnitude,
    };
    first.applyImpulse({ x: -impulse.x, y: -impulse.y });
    second.applyImpulse(impulse);
  }
  const correction = (Math.max(collision.penetration - 0.001, 0) * 0.8) / inverseMass;
  if (!first.static) {
    first.position.x -= collision.normal.x * correction * first.inverseMass;
    first.position.y -= collision.normal.y * correction * first.inverseMass;
  }
  if (!second.static) {
    second.position.x += collision.normal.x * correction * second.inverseMass;
    second.position.y += collision.normal.y * correction * second.inverseMass;
  }
}

type Collision = { normal: Vector2; penetration: number };

function detectCollision(first: PhysicsBody, second: PhysicsBody): Collision | undefined {
  if (first.shape.kind === 'circle' && second.shape.kind === 'circle')
    return circleCircle(first, second);
  const firstBox = toBox(first);
  const secondBox = toBox(second);
  const dx = second.position.x - first.position.x;
  const dy = second.position.y - first.position.y;
  const overlapX = firstBox.halfWidth + secondBox.halfWidth - Math.abs(dx);
  const overlapY = firstBox.halfHeight + secondBox.halfHeight - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return undefined;
  return overlapX < overlapY
    ? { normal: { x: Math.sign(dx) || 1, y: 0 }, penetration: overlapX }
    : { normal: { x: 0, y: Math.sign(dy) || 1 }, penetration: overlapY };
}

function circleCircle(first: PhysicsBody, second: PhysicsBody): Collision | undefined {
  const dx = second.position.x - first.position.x;
  const dy = second.position.y - first.position.y;
  const distance = Math.hypot(dx, dy);
  const penetration =
    first.shape.kind === 'circle' && second.shape.kind === 'circle'
      ? first.shape.radius + second.shape.radius - distance
      : 0;
  if (penetration <= 0) return undefined;
  return {
    normal: distance === 0 ? { x: 1, y: 0 } : { x: dx / distance, y: dy / distance },
    penetration,
  };
}

function toBox(body: PhysicsBody): { halfWidth: number; halfHeight: number } {
  return body.shape.kind === 'circle'
    ? { halfWidth: body.shape.radius, halfHeight: body.shape.radius }
    : { halfWidth: body.shape.width / 2, halfHeight: body.shape.height / 2 };
}

function validateBodyDefinition(definition: PhysicsBodyDefinition): void {
  if (!definition.id.trim()) throw new Error('Physics body requires a non-empty id.');
  validateShape(definition.shape);
  if (definition.mass !== undefined) validatePositive(definition.mass, 'mass');
  for (const value of [definition.restitution, definition.friction])
    if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > 1))
      throw new Error('Physics restitution and friction must be between zero and one.');
  if (definition.damping !== undefined) validateRange(definition.damping, 0, 100, 'damping');
  if (definition.gravityScale !== undefined && !Number.isFinite(definition.gravityScale))
    throw new Error('Gravity scale must be finite.');
}
function validateShape(shape: PhysicsShape): void {
  if (shape.kind === 'circle') validatePositive(shape.radius, 'circle radius');
  else {
    validatePositive(shape.width, 'box width');
    validatePositive(shape.height, 'box height');
  }
}
function validateBounds(bounds: PhysicsBounds): PhysicsBounds {
  validateFiniteVector(bounds, 'bounds origin');
  validatePositive(bounds.width, 'bounds width');
  validatePositive(bounds.height, 'bounds height');
  return { ...bounds };
}
function validateVector(value: Vector2, name: string): Vector2 {
  validateFiniteVector(value, name);
  return { ...value };
}
function validateFiniteVector(value: Vector2, name: string): void {
  if (!Number.isFinite(value.x) || !Number.isFinite(value.y))
    throw new Error(`${name} must contain finite values.`);
}
function validatePositive(value: number, name: string): number {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`${name} must be finite and greater than zero.`);
  return value;
}
function validateInteger(value: number, min: number, max: number, name: string): number {
  if (!Number.isInteger(value) || value < min || value > max)
    throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  return value;
}
function validateRange(value: number, min: number, max: number, name: string): number {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new Error(`${name} must be between ${min} and ${max}.`);
  return value;
}

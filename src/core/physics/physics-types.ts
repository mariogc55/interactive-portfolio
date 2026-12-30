export type PhysicsBodyId = string;

export type Vector2 = {
  readonly x: number;
  readonly y: number;
};

export type PhysicsShape =
  | { readonly kind: 'circle'; readonly radius: number }
  | { readonly kind: 'box'; readonly width: number; readonly height: number };

export type PhysicsBounds = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export type PhysicsBodyDefinition = {
  readonly id: PhysicsBodyId;
  readonly shape: PhysicsShape;
  readonly position: Vector2;
  readonly velocity?: Vector2;
  readonly acceleration?: Vector2;
  readonly mass?: number;
  readonly static?: boolean;
  readonly restitution?: number;
  readonly friction?: number;
  readonly damping?: number;
  readonly gravityScale?: number;
  readonly active?: boolean;
};

export type PhysicsBodySnapshot = {
  readonly id: PhysicsBodyId;
  readonly shape: PhysicsShape;
  readonly position: Vector2;
  readonly velocity: Vector2;
  readonly acceleration: Vector2;
  readonly mass: number;
  readonly static: boolean;
  readonly active: boolean;
};

export type PhysicsWorldOptions = {
  readonly gravity?: Vector2;
  readonly bounds?: PhysicsBounds;
  readonly fixedTimeStepMs?: number;
  readonly maxSubSteps?: number;
  readonly maxDeltaMs?: number;
  readonly maxBodies?: number;
  readonly defaultRestitution?: number;
  readonly defaultFriction?: number;
  readonly defaultDamping?: number;
};

export type PhysicsUpdateResult = {
  readonly simulatedMs: number;
  readonly substeps: number;
  readonly accumulatorMs: number;
  readonly activeBodies: number;
};

export type RadialForce = {
  readonly origin: Vector2;
  readonly radius: number;
  readonly strength: number;
  readonly mode: 'attract' | 'repel';
};

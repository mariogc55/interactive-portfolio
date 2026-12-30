import type { GeometryNode } from '../geometry/types';
import type { PhysicsBody } from './physics-world';

/** Applies the physics-owned position while preserving rotation and scale owners. */
export function applyPhysicsPosition(body: PhysicsBody, node: GeometryNode): GeometryNode {
  if (body.id !== node.id)
    throw new Error(`Physics body "${body.id}" cannot control geometry "${node.id}".`);
  return {
    ...node,
    transform: {
      ...node.transform,
      x: body.position.x,
      y: body.position.y,
    },
  };
}

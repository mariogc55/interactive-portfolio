import { validateGeometry } from '../geometry/validation';
import type { GeometryGroup, GeometryNode, GeometryPrimitive } from '../geometry/types';
import type {
  GraphicalResourceDefinition,
  GraphicalResourceInstance,
  GraphicalResourceInstanceId,
  GraphicalResourceId,
} from './resource-types';

export class GraphicalResourceRegistry {
  private readonly resources = new Map<GraphicalResourceId, GraphicalResourceDefinition>();
  private readonly instances = new Map<GraphicalResourceInstanceId, GraphicalResourceInstance>();
  private instanceSequence = 0;

  register(resource: GraphicalResourceDefinition): void {
    if (this.resources.has(resource.id)) {
      throw new Error(`Graphical resource "${resource.id}" is already registered.`);
    }

    assertValidDefinition(resource.definition, resource.id);
    this.resources.set(resource.id, cloneResource(resource));
  }

  has(resourceId: GraphicalResourceId): boolean {
    return this.resources.has(resourceId);
  }

  get(resourceId: GraphicalResourceId): GraphicalResourceDefinition {
    const resource = this.resources.get(resourceId);
    if (!resource) {
      throw new Error(`Graphical resource "${resourceId}" does not exist.`);
    }
    return cloneResource(resource);
  }

  createInstance(
    resourceId: GraphicalResourceId,
    instanceId = `${resourceId}:${++this.instanceSequence}`,
  ): GraphicalResourceInstance {
    if (this.instances.has(instanceId)) {
      throw new Error(`Graphical resource instance "${instanceId}" already exists.`);
    }

    const resource = this.get(resourceId);
    const instance: GraphicalResourceInstance = {
      instanceId,
      resourceId,
      definition: cloneGeometryNode(resource.definition),
    };
    this.instances.set(instanceId, instance);
    return cloneInstance(instance);
  }

  getInstance(instanceId: GraphicalResourceInstanceId): GraphicalResourceInstance {
    const instance = this.instances.get(instanceId);
    if (!instance) {
      throw new Error(`Graphical resource instance "${instanceId}" does not exist.`);
    }
    return cloneInstance(instance);
  }

  updateInstance(
    instanceId: GraphicalResourceInstanceId,
    update: (definition: GeometryNode) => GeometryNode,
  ): GraphicalResourceInstance {
    const current = this.getInstance(instanceId);
    const nextDefinition = update(current.definition);
    assertValidDefinition(nextDefinition, instanceId);
    const nextInstance = { ...current, definition: cloneGeometryNode(nextDefinition) };
    this.instances.set(instanceId, nextInstance);
    return cloneInstance(nextInstance);
  }

  releaseInstance(instanceId: GraphicalResourceInstanceId): boolean {
    return this.instances.delete(instanceId);
  }

  remove(resourceId: GraphicalResourceId): boolean {
    const inUse = [...this.instances.values()].some(
      (instance) => instance.resourceId === resourceId,
    );
    if (inUse) {
      throw new Error(`Graphical resource "${resourceId}" still has active instances.`);
    }
    return this.resources.delete(resourceId);
  }

  clear(): void {
    this.instances.clear();
    this.resources.clear();
  }
}

export function cloneGeometryNode(node: GeometryNode): GeometryNode {
  if (node.kind === 'group') {
    const group: GeometryGroup = {
      ...node,
      transform: { ...node.transform },
      style: { ...node.style },
      children: node.children.map(cloneGeometryNode),
    };
    return group;
  }

  const primitive: GeometryPrimitive = {
    ...node,
    transform: { ...node.transform },
    style: { ...node.style },
  };
  if (primitive.kind === 'triangle') {
    return {
      ...primitive,
      vertices: [
        { ...primitive.vertices[0] },
        { ...primitive.vertices[1] },
        { ...primitive.vertices[2] },
      ],
    };
  }
  if (primitive.kind === 'line') {
    return { ...primitive, start: { ...primitive.start }, end: { ...primitive.end } };
  }
  if (primitive.kind === 'contour') {
    return { ...primitive, points: primitive.points.map((point) => ({ ...point })) };
  }
  return primitive;
}

function cloneResource(resource: GraphicalResourceDefinition): GraphicalResourceDefinition {
  return {
    ...resource,
    metadata: { ...resource.metadata },
    definition: cloneGeometryNode(resource.definition),
  };
}

function cloneInstance(instance: GraphicalResourceInstance): GraphicalResourceInstance {
  return { ...instance, definition: cloneGeometryNode(instance.definition) };
}

function assertValidDefinition(definition: GeometryNode, id: string): void {
  const validation = validateGeometry(definition);
  if (!validation.valid) {
    throw new Error(`Invalid graphical resource "${id}": ${validation.errors.join(' ')}`);
  }
}

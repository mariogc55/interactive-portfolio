import { describe, expect, it } from 'vitest';
import { createInitialComposition } from '../../src/core/geometry/composition';
import { GraphicalResourceRegistry } from '../../src/core/resources/resource-registry';
import type { GraphicalResourceDefinition } from '../../src/core/resources/resource-types';

const resource: GraphicalResourceDefinition = {
  id: 'test-resource',
  name: 'Test resource',
  type: 'geometry',
  definition: createInitialComposition()[0],
  metadata: { source: 'project-generated' },
};

describe('GraphicalResourceRegistry', () => {
  it('registers and retrieves validated resources', () => {
    const registry = new GraphicalResourceRegistry();

    registry.register(resource);

    expect(registry.has(resource.id)).toBe(true);
    expect(registry.get(resource.id).name).toBe('Test resource');
    expect(() => registry.register(resource)).toThrow('already registered');
  });

  it('creates independent instances from one definition', () => {
    const registry = new GraphicalResourceRegistry();
    registry.register(resource);

    const first = registry.createInstance(resource.id, 'first');
    const second = registry.createInstance(resource.id, 'second');
    const updated = registry.updateInstance(first.instanceId, (definition) => ({
      ...definition,
      transform: { ...definition.transform, x: 42 },
    }));

    expect(first.instanceId).not.toBe(second.instanceId);
    expect(updated.definition.transform.x).toBe(42);
    expect(registry.getInstance(second.instanceId).definition.transform.x).toBe(160);
  });

  it('rejects missing resources and protects resources with active instances', () => {
    const registry = new GraphicalResourceRegistry();
    registry.register(resource);

    expect(() => registry.get('missing')).toThrow('does not exist');
    const instance = registry.createInstance(resource.id, 'active');
    expect(() => registry.remove(resource.id)).toThrow('active instances');
    expect(registry.releaseInstance(instance.instanceId)).toBe(true);
    expect(registry.releaseInstance(instance.instanceId)).toBe(false);
    expect(registry.remove(resource.id)).toBe(true);
  });

  it('validates definitions and clears resource ownership', () => {
    const registry = new GraphicalResourceRegistry();
    const invalid = {
      ...resource,
      id: 'invalid',
      definition: {
        ...resource.definition,
        transform: { ...resource.definition.transform, scaleX: 0 },
      },
    };

    expect(() => registry.register(invalid)).toThrow('Invalid graphical resource');
    registry.register(resource);
    registry.createInstance(resource.id, 'instance');
    registry.clear();
    expect(registry.has(resource.id)).toBe(false);
  });
});

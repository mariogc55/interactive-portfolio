import { describe, expect, it } from 'vitest';
import { CharacterBuilder } from '../../src/core/characters/character-builder';
import type {
  CharacterDefinition,
  CharacterPartDefinition,
} from '../../src/core/characters/character-types';
import type { GeometryNode } from '../../src/core/geometry/types';

const style = {
  fill: 0xff7900,
  stroke: 0xff7900,
  strokeWidth: 2,
  opacity: 1,
  visible: true,
} as const;
const transform = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 } as const;
const circle = (id: string, radius = 5): GeometryNode => ({
  id,
  kind: 'circle',
  radius,
  transform,
  style,
});

const character: CharacterDefinition = {
  id: 'test-character',
  name: 'Test Character',
  root: {
    id: 'body',
    geometry: { kind: 'inline', geometry: circle('body-geometry', 10) },
    transform: { x: 20, y: 30 },
    children: [
      {
        id: 'arm',
        geometry: { kind: 'inline', geometry: circle('arm-geometry', 3) },
        transform: { x: 10, y: 0, rotation: 0.5 },
        pivot: { x: 2, y: 0 },
        renderOrder: 2,
      },
      {
        id: 'eye',
        geometry: { kind: 'inline', geometry: circle('eye-geometry', 1) },
        transform: { x: 2, y: -3 },
        renderOrder: 1,
      },
    ],
  },
};

describe('CharacterBuilder', () => {
  it('builds a hierarchical renderable with stable ids and render order', () => {
    const instance = new CharacterBuilder().createInstance(character, 'instance-a');
    const geometry = instance.getRenderable();
    const body = geometry.children[0];

    expect(geometry.id).toBe('instance-a');
    expect(body.id).toBe('instance-a:part:body');
    expect(body.kind).toBe('group');
    if (body.kind !== 'group') return;
    expect(body.children.map((child) => child.id)).toEqual([
      'instance-a:part:body:geometry:body-geometry',
      'instance-a:part:eye',
      'instance-a:part:arm',
    ]);
  });

  it('keeps multiple instances independent and exposes local pivot state', () => {
    const builder = new CharacterBuilder();
    const first = builder.createInstance(character, 'first');
    const second = builder.createInstance(character, 'second');

    first.setPartTransform('arm', { rotation: 1 });

    expect(first.getPartSnapshot('arm').transform.rotation).toBe(1);
    expect(first.getPartSnapshot('arm').pivot).toEqual({ x: 2, y: 0 });
    expect(second.getPartSnapshot('arm').transform.rotation).toBe(0.5);
    expect(first.getRenderable().id).not.toBe(second.getRenderable().id);
  });

  it('supports resource references without duplicating definitions', () => {
    const resources = new Map([['shared-circle', circle('shared', 7)]]);
    const builder = new CharacterBuilder({
      has: (id) => resources.has(id),
      getGeometry: (id) => resources.get(id)!,
    });
    const definition: CharacterDefinition = {
      ...character,
      root: { ...character.root, geometry: { kind: 'resource', resourceId: 'shared-circle' } },
    };
    const instance = builder.createInstance(definition, 'resource-instance');
    expect(instance.getRenderable().children).toHaveLength(1);
    expect(resources.get('shared-circle')?.id).toBe('shared');
  });

  it('rejects duplicate ids, cycles, invalid resources, values and complexity', () => {
    const builder = new CharacterBuilder();
    const cyclicRoot = { ...character.root, children: [] } as CharacterPartDefinition & {
      children: CharacterPartDefinition[];
    };
    cyclicRoot.children.push(cyclicRoot);
    expect(() => builder.createInstance({ ...character, root: cyclicRoot }, 'cycle')).toThrow(
      'cycle',
    );
    expect(() =>
      builder.createInstance(
        {
          ...character,
          root: {
            ...character.root,
            children: [character.root.children![0], character.root.children![0]],
          },
        },
        'duplicate',
      ),
    ).toThrow('duplicated');
    expect(() =>
      builder.createInstance(
        { ...character, root: { ...character.root, transform: { x: Number.NaN } } },
        'nan',
      ),
    ).toThrow('finite');
    expect(() => new CharacterBuilder(undefined, { maxParts: 0 })).toThrow('between');
    expect(() =>
      new CharacterBuilder().createInstance(
        {
          ...character,
          root: { ...character.root, geometry: { kind: 'resource', resourceId: 'missing' } },
        },
        'missing',
      ),
    ).toThrow('does not exist');
  });

  it('releases the renderable and rejects access after destruction', () => {
    const instance = new CharacterBuilder().createInstance(character, 'destroyed');
    instance.destroy();
    expect(instance.destroyedState).toBe(true);
    expect(() => instance.getRenderable()).toThrow('destroyed');
    expect(() => instance.setPartTransform('body', { x: 1 })).toThrow('destroyed');
  });
});

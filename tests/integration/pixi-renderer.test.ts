import { describe, expect, it, vi } from 'vitest';
import type { GeometryNode } from '../../src/core/geometry/types';

const { MockApplication, MockContainer, MockGraphics, mockApplication } = vi.hoisted(() => {
  class MockContainer {
    readonly children: MockContainer[] = [];
    parent: MockContainer | null = null;
    readonly position = { set: vi.fn() };
    readonly scale = { set: vi.fn() };
    rotation = 0;
    alpha = 1;
    visible = true;

    addChild(child: MockContainer) {
      child.parent = this;
      this.children.push(child);
    }
  }

  class MockGraphics extends MockContainer {
    clear = vi.fn(() => this);
    circle = vi.fn(() => this);
    ellipse = vi.fn(() => this);
    rect = vi.fn(() => this);
    poly = vi.fn(() => this);
    regularPoly = vi.fn(() => this);
    moveTo = vi.fn(() => this);
    lineTo = vi.fn(() => this);
    closePath = vi.fn(() => this);
    fill = vi.fn(() => this);
    stroke = vi.fn(() => this);
  }

  class MockApplication {
    readonly stage = new MockContainer();
    readonly canvas = document.createElement('canvas');
    readonly init = vi.fn(async () => undefined);
    readonly render = vi.fn();
    readonly destroy = vi.fn();
    readonly renderer = { resolution: 1, resize: vi.fn() };

    constructor() {
      mockApplication.instances.push(this);
    }
  }

  const mockApplication = { instances: [] as MockApplication[] };
  return { MockApplication, MockContainer, MockGraphics, mockApplication };
});

vi.mock('pixi.js', () => ({
  Application: MockApplication,
  Container: MockContainer,
  Graphics: MockGraphics,
}));

import { PixiGraphicsRenderer } from '../../src/infrastructure/graphics/pixi/pixi-graphics-renderer';
import { generateProceduralComposition } from '../../src/core/procedural/procedural-generator';
import { GraphicalResourceRegistry } from '../../src/core/resources/resource-registry';
import { applyPhysicsPosition } from '../../src/core/physics/physics-geometry-binding';
import { PhysicsWorld } from '../../src/core/physics/physics-world';
import { CharacterBuilder } from '../../src/core/characters/character-builder';

const transform = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 } as const;
const style = {
  fill: 0xff7900,
  stroke: 0xff7900,
  strokeWidth: 2,
  opacity: 1,
  visible: true,
} as const;

const primitives: readonly GeometryNode[] = [
  { id: 'circle', kind: 'circle', radius: 10, transform, style },
  { id: 'ellipse', kind: 'ellipse', radiusX: 12, radiusY: 8, transform, style },
  { id: 'square', kind: 'square', size: 20, transform, style },
  { id: 'rectangle', kind: 'rectangle', width: 20, height: 10, transform, style },
  {
    id: 'triangle',
    kind: 'triangle',
    vertices: [
      { x: 0, y: -5 },
      { x: 5, y: 5 },
      { x: -5, y: 5 },
    ],
    transform,
    style,
  },
  { id: 'polygon', kind: 'polygon', sides: 6, radius: 10, transform, style },
  { id: 'line', kind: 'line', start: { x: 0, y: 0 }, end: { x: 10, y: 10 }, transform, style },
  {
    id: 'contour',
    kind: 'contour',
    points: [
      { x: -5, y: -5 },
      { x: 5, y: -5 },
      { x: 0, y: 5 },
    ],
    transform,
    style,
  },
  {
    id: 'group',
    kind: 'group',
    transform,
    style: { opacity: 1, visible: true },
    children: [{ id: 'group-circle', kind: 'circle', radius: 4, transform, style }],
  },
];

describe('PixiGraphicsRenderer', () => {
  it('mounts, renders all primitive kinds, reuses objects and destroys resources', async () => {
    const container = document.createElement('div');
    Object.defineProperties(container, {
      clientWidth: { value: 800 },
      clientHeight: { value: 500 },
    });
    const renderer = new PixiGraphicsRenderer();

    await renderer.mount(container, primitives);
    renderer.render(primitives);

    const application = mockApplication.instances.at(-1);
    expect(container.querySelector('canvas')).toBeTruthy();
    expect(application?.init).toHaveBeenCalledOnce();
    expect(application?.render).toHaveBeenCalledTimes(2);
    expect(application?.stage.position.set).toHaveBeenCalledWith(400, 250);
    expect(application?.stage.scale.set).toHaveBeenCalledWith(1, 1);
    expect(application?.stage.children).toHaveLength(primitives.length);

    renderer.destroy();
    expect(application?.destroy).toHaveBeenCalledOnce();
  });

  it('rejects rendering before mount and prevents duplicate mounting', async () => {
    const renderer = new PixiGraphicsRenderer();
    const container = document.createElement('div');

    expect(() => renderer.render([])).toThrow('must be mounted');
    await renderer.mount(container, []);
    await expect(renderer.mount(container, [])).rejects.toThrow('already mounted');
    renderer.destroy();
  });

  it('rejects invalid geometry during mounting', async () => {
    const renderer = new PixiGraphicsRenderer();
    const invalidGeometry: GeometryNode = {
      id: 'invalid',
      kind: 'circle',
      radius: 0,
      transform,
      style,
    };

    await expect(renderer.mount(document.createElement('div'), [invalidGeometry])).rejects.toThrow(
      'Invalid geometry',
    );
    renderer.destroy();
  });

  it('renders a procedural resource fixture through the registry without production demo state', async () => {
    const registry = new GraphicalResourceRegistry();
    const definition = generateProceduralComposition({
      id: 'rf008-fixture',
      seed: 7,
      count: 3,
      primitive: 'polygon',
      distribution: 'ring',
      bounds: { width: 320, height: 320 },
      size: { min: 3, max: 5 },
      style,
    });
    registry.register({
      id: 'rf008-fixture',
      name: 'RF-008 test fixture',
      type: 'geometry',
      definition,
      metadata: { source: 'project-generated' },
    });
    const instance = registry.createInstance('rf008-fixture', 'rf008-test-instance');
    const renderer = new PixiGraphicsRenderer();
    const container = document.createElement('div');

    await renderer.mount(container, [instance.definition]);

    const application = mockApplication.instances.at(-1);
    expect(application?.stage.children).toHaveLength(1);
    expect(container.querySelector('canvas')).toBeTruthy();
    expect(registry.releaseInstance(instance.instanceId)).toBe(true);
    registry.clear();
    renderer.destroy();
  });

  it('applies DPR quality profiles without changing CSS dimensions', async () => {
    const originalDpr = window.devicePixelRatio;
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 });
    try {
      const container = document.createElement('div');
      Object.defineProperties(container, {
        clientWidth: { value: 320 },
        clientHeight: { value: 180 },
      });
      const renderer = new PixiGraphicsRenderer();

      await renderer.mount(container, []);
      const application = mockApplication.instances.at(-1);
      renderer.setResolution(1);
      expect(application?.renderer.resolution).toBe(1);
      renderer.setResolution(1.5);
      expect(application?.renderer.resolution).toBe(1.5);
      renderer.setResolution(2);
      expect(application?.renderer.resolution).toBe(2);
      expect(application?.renderer.resize).toHaveBeenCalledTimes(3);
      expect(container.clientWidth).toBe(320);
      expect(container.clientHeight).toBe(180);
      renderer.destroy();
    } finally {
      Object.defineProperty(window, 'devicePixelRatio', {
        configurable: true,
        value: originalDpr,
      });
    }
  });

  it('renders an opt-in physics fixture through the renderer lifecycle', async () => {
    const world = new PhysicsWorld({ gravity: { x: 0, y: 0 }, fixedTimeStepMs: 10 });
    const body = world.addBody({
      id: 'physics-fixture',
      shape: { kind: 'circle', radius: 8 },
      position: { x: 10, y: 10 },
      velocity: { x: 20, y: 0 },
    });
    const node: GeometryNode = {
      id: 'physics-fixture',
      kind: 'circle',
      radius: 8,
      transform,
      style,
    };
    const renderer = new PixiGraphicsRenderer();
    const container = document.createElement('div');
    await renderer.mount(container, [node]);
    world.update(10);
    renderer.render([applyPhysicsPosition(body, node)]);
    expect(mockApplication.instances.at(-1)?.stage.children).toHaveLength(1);
    renderer.destroy();
    world.destroy();
  });

  it('renders an independent hierarchical character fixture through Pixi lifecycle', async () => {
    const character = new CharacterBuilder().createInstance(
      {
        id: 'rf011-fixture-character',
        name: 'RF-011 fixture',
        root: {
          id: 'body',
          geometry: {
            kind: 'inline',
            geometry: { id: 'body-geometry', kind: 'circle', radius: 20, transform, style },
          },
          children: [
            {
              id: 'arm',
              geometry: {
                kind: 'inline',
                geometry: {
                  id: 'arm-geometry',
                  kind: 'rectangle',
                  width: 20,
                  height: 5,
                  transform,
                  style,
                },
              },
              transform: { x: 20, y: 0, rotation: 0.25 },
              pivot: { x: 10, y: 0 },
            },
          ],
        },
      },
      'rf011-fixture-instance',
    );
    const renderer = new PixiGraphicsRenderer();
    const container = document.createElement('div');
    await renderer.mount(container, [character.getRenderable()]);
    character.setPartTransform('arm', { rotation: 0.5 });
    renderer.render([character.getRenderable()]);
    expect(mockApplication.instances.at(-1)?.stage.children).toHaveLength(1);
    renderer.destroy();
    character.destroy();
  });
});

import { cloneGeometryNode } from '../resources/resource-registry';
import { validateGeometry } from '../geometry/validation';
import type { GeometryGroup, GeometryNode, GeometryTransform, Point } from '../geometry/types';
import type {
  CharacterBuilderOptions,
  CharacterDefinition,
  CharacterGeometryReference,
  CharacterInstanceId,
  CharacterPartDefinition,
  CharacterPartId,
  CharacterPartSnapshot,
  CharacterResourceResolver,
  CharacterTransform,
} from './character-types';

export const MAX_CHARACTER_PARTS = 256;
const IDENTITY_TRANSFORM: CharacterTransform = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
const DEFAULT_PIVOT: Point = { x: 0, y: 0 };
type MutableGroup = {
  id: string;
  kind: 'group';
  transform: GeometryTransform;
  style: GeometryGroup['style'];
  children: GeometryNode[];
};
type PartMetadata = { pivot: Point; renderOrder: number };

export class CharacterBuilder {
  private readonly resolver?: CharacterResourceResolver;
  private readonly maxParts: number;

  constructor(resolver?: CharacterResourceResolver, options: CharacterBuilderOptions = {}) {
    this.resolver = resolver;
    this.maxParts = validatePartLimit(options.maxParts ?? MAX_CHARACTER_PARTS);
  }

  validate(definition: CharacterDefinition): void {
    validateCharacterDefinition(definition, this.resolver, this.maxParts);
  }

  createInstance(
    definition: CharacterDefinition,
    instanceId: CharacterInstanceId,
  ): CharacterInstance {
    this.validate(definition);
    if (!instanceId.trim()) throw new Error('Character instance requires a non-empty id.');
    return new CharacterInstance(definition, instanceId, this.resolver, this.maxParts);
  }
}

export class CharacterInstance {
  readonly instanceId: CharacterInstanceId;
  readonly definitionId: string;
  private readonly definition: CharacterDefinition;
  private readonly resolver?: CharacterResourceResolver;
  private readonly maxParts: number;
  private geometry: MutableGroup;
  private readonly partGroups = new Map<CharacterPartId, MutableGroup>();
  private readonly partMetadata = new Map<CharacterPartId, PartMetadata>();
  private destroyed = false;

  constructor(
    definition: CharacterDefinition,
    instanceId: CharacterInstanceId,
    resolver: CharacterResourceResolver | undefined,
    maxParts: number,
  ) {
    this.definition = definition;
    this.instanceId = instanceId;
    this.definitionId = definition.id;
    this.resolver = resolver;
    this.maxParts = maxParts;
    this.geometry = buildCharacterGeometry(
      definition,
      instanceId,
      resolver,
      maxParts,
      this.partGroups,
      this.partMetadata,
    );
  }

  get destroyedState(): boolean {
    return this.destroyed;
  }

  getRenderable(): GeometryGroup {
    this.assertAlive();
    return this.geometry;
  }

  getPartSnapshot(partId: CharacterPartId): CharacterPartSnapshot {
    this.assertAlive();
    const part = this.partGroups.get(partId);
    if (!part)
      throw new Error(
        `Character part "${partId}" does not exist in instance "${this.instanceId}".`,
      );
    const definition = findPartDefinition(this.definition.root, partId);
    return createPartSnapshot(definition, this.partGroups, this.partMetadata);
  }

  setPartTransform(partId: CharacterPartId, update: Partial<CharacterTransform>): void {
    this.assertAlive();
    validatePartialTransform(update);
    const part = this.partGroups.get(partId);
    if (!part)
      throw new Error(
        `Character part "${partId}" does not exist in instance "${this.instanceId}".`,
      );
    Object.assign(part.transform, update);
  }

  reset(): void {
    this.assertAlive();
    this.partGroups.clear();
    this.partMetadata.clear();
    this.geometry = buildCharacterGeometry(
      this.definition,
      this.instanceId,
      this.resolver,
      this.maxParts,
      this.partGroups,
      this.partMetadata,
    );
  }

  destroy(): void {
    if (this.destroyed) return;
    this.partGroups.clear();
    this.geometry.children = [];
    this.destroyed = true;
  }

  private assertAlive(): void {
    if (this.destroyed)
      throw new Error(`Character instance "${this.instanceId}" has been destroyed.`);
  }
}

function buildCharacterGeometry(
  definition: CharacterDefinition,
  instanceId: string,
  resolver: CharacterResourceResolver | undefined,
  maxParts: number,
  partGroups: Map<CharacterPartId, MutableGroup>,
  partMetadata: Map<CharacterPartId, PartMetadata>,
): MutableGroup {
  const root: MutableGroup = {
    id: instanceId,
    kind: 'group',
    transform: { ...IDENTITY_TRANSFORM },
    style: { opacity: 1, visible: true },
    children: [],
  };
  const context = { count: 0, ids: new Set<string>(), active: new WeakSet<object>() };
  root.children = [
    buildPart(definition.root, instanceId, resolver, maxParts, context, partGroups, partMetadata),
  ];
  return root;
}

function buildPart(
  definition: CharacterPartDefinition,
  instanceId: string,
  resolver: CharacterResourceResolver | undefined,
  maxParts: number,
  context: { count: number; ids: Set<string>; active: WeakSet<object> },
  partGroups: Map<CharacterPartId, MutableGroup>,
  partMetadata: Map<CharacterPartId, PartMetadata>,
): MutableGroup {
  if (context.active.has(definition))
    throw new Error(`Character hierarchy contains a cycle at part "${definition.id}".`);
  context.active.add(definition);
  context.count += 1;
  if (context.count > maxParts)
    throw new Error(`Character exceeds the maximum of ${maxParts} parts.`);
  if (context.ids.has(definition.id))
    throw new Error(`Character part "${definition.id}" is duplicated.`);
  context.ids.add(definition.id);

  const transform = normalizeTransform(definition.transform);
  const pivot = definition.pivot ?? DEFAULT_PIVOT;
  const group: MutableGroup = {
    id: `${instanceId}:part:${definition.id}`,
    kind: 'group',
    transform,
    style: { opacity: 1, visible: true },
    children: [],
  };
  partGroups.set(definition.id, group);
  partMetadata.set(definition.id, {
    pivot: { ...pivot },
    renderOrder: definition.renderOrder ?? 0,
  });
  const geometry = resolveGeometry(definition.geometry, resolver);
  const remapped = remapGeometry(geometry, `${group.id}:geometry`);
  group.children.push({
    ...remapped,
    transform: {
      ...remapped.transform,
      x: remapped.transform.x - pivot.x,
      y: remapped.transform.y - pivot.y,
    },
  });
  const children = [...(definition.children ?? [])].sort(
    (first, second) => (first.renderOrder ?? 0) - (second.renderOrder ?? 0),
  );
  for (const child of children)
    group.children.push(
      buildPart(child, instanceId, resolver, maxParts, context, partGroups, partMetadata),
    );
  context.active.delete(definition);
  return group;
}

function resolveGeometry(
  reference: CharacterGeometryReference,
  resolver?: CharacterResourceResolver,
): GeometryNode {
  if (reference.kind === 'inline') return cloneGeometryNode(reference.geometry);
  if (!resolver?.has(reference.resourceId))
    throw new Error(`Character resource "${reference.resourceId}" does not exist.`);
  return cloneGeometryNode(resolver.getGeometry(reference.resourceId));
}

function findPartDefinition(
  root: CharacterPartDefinition,
  partId: CharacterPartId,
): CharacterPartDefinition {
  if (root.id === partId) return root;
  for (const child of root.children ?? []) {
    try {
      return findPartDefinition(child, partId);
    } catch {
      // Continue searching sibling branches.
    }
  }
  throw new Error(`Character part "${partId}" does not exist in the definition.`);
}

function createPartSnapshot(
  definition: CharacterPartDefinition,
  partGroups: Map<CharacterPartId, MutableGroup>,
  metadata: Map<CharacterPartId, PartMetadata>,
): CharacterPartSnapshot {
  const group = partGroups.get(definition.id);
  const partMetadata = metadata.get(definition.id);
  if (!group || !partMetadata)
    throw new Error(`Character part "${definition.id}" has no runtime state.`);
  return {
    id: definition.id,
    transform: { ...group.transform },
    pivot: { ...partMetadata.pivot },
    renderOrder: partMetadata.renderOrder,
    children: [...(definition.children ?? [])]
      .sort((first, second) => (first.renderOrder ?? 0) - (second.renderOrder ?? 0))
      .map((child) => createPartSnapshot(child, partGroups, metadata)),
  };
}

function remapGeometry(node: GeometryNode, prefix: string): GeometryNode {
  const clone = cloneGeometryNode(node);
  if (clone.kind === 'group') {
    return {
      ...clone,
      id: `${prefix}:${clone.id}`,
      children: clone.children.map((child) => remapGeometry(child, `${prefix}:${child.id}`)),
    };
  }
  return { ...clone, id: `${prefix}:${clone.id}` };
}

function validateCharacterDefinition(
  definition: CharacterDefinition,
  resolver: CharacterResourceResolver | undefined,
  maxParts: number,
): void {
  if (!definition.id.trim() || !definition.name.trim())
    throw new Error('Character definition requires a non-empty id and name.');
  if (!definition.root || typeof definition.root !== 'object')
    throw new Error('Character definition requires a root part.');
  const context = { count: 0, ids: new Set<string>(), active: new WeakSet<object>() };
  validatePart(definition.root, resolver, maxParts, context);
}

function validatePart(
  definition: CharacterPartDefinition,
  resolver: CharacterResourceResolver | undefined,
  maxParts: number,
  context: { count: number; ids: Set<string>; active: WeakSet<object> },
): void {
  if (!definition || typeof definition !== 'object')
    throw new Error('Character parts must be objects.');
  if (context.active.has(definition))
    throw new Error(`Character hierarchy contains a cycle at part "${definition.id}".`);
  if (!definition.id.trim()) throw new Error('Character parts require non-empty ids.');
  if (context.ids.has(definition.id))
    throw new Error(`Character part "${definition.id}" is duplicated.`);
  context.active.add(definition);
  context.ids.add(definition.id);
  context.count += 1;
  if (context.count > maxParts)
    throw new Error(`Character exceeds the maximum of ${maxParts} parts.`);
  validatePartialTransform(definition.transform ?? {});
  if (definition.pivot) validatePoint(definition.pivot, 'Character pivot');
  if (definition.renderOrder !== undefined && !Number.isFinite(definition.renderOrder))
    throw new Error('Character render order must be finite.');
  if (definition.geometry.kind === 'resource') {
    if (!resolver?.has(definition.geometry.resourceId))
      throw new Error(`Character resource "${definition.geometry.resourceId}" does not exist.`);
  } else {
    const result = validateGeometry(definition.geometry.geometry);
    if (!result.valid) throw new Error(`Invalid character geometry: ${result.errors.join(' ')}`);
  }
  for (const child of definition.children ?? []) validatePart(child, resolver, maxParts, context);
  context.active.delete(definition);
}

function normalizeTransform(
  transform: Partial<CharacterTransform> | undefined,
): CharacterTransform {
  validatePartialTransform(transform ?? {});
  return { ...IDENTITY_TRANSFORM, ...transform };
}
function validatePartialTransform(transform: Partial<CharacterTransform>): void {
  for (const value of [
    transform.x,
    transform.y,
    transform.rotation,
    transform.scaleX,
    transform.scaleY,
  ])
    if (value !== undefined && !Number.isFinite(value))
      throw new Error('Character transforms must contain finite values.');
  if (
    (transform.scaleX !== undefined && transform.scaleX <= 0) ||
    (transform.scaleY !== undefined && transform.scaleY <= 0)
  )
    throw new Error('Character scales must be greater than zero.');
}
function validatePoint(point: Point, name: string): void {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y))
    throw new Error(`${name} must contain finite values.`);
}
function validatePartLimit(limit: number): number {
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_CHARACTER_PARTS)
    throw new Error(`Character part limit must be between 1 and ${MAX_CHARACTER_PARTS}.`);
  return limit;
}

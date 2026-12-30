import type { GeometryNode, GeometryTransform, Point } from '../geometry/types';

export type CharacterId = string;
export type CharacterPartId = string;
export type CharacterInstanceId = string;

export type CharacterTransform = GeometryTransform;

export type CharacterGeometryReference =
  | { readonly kind: 'inline'; readonly geometry: GeometryNode }
  | { readonly kind: 'resource'; readonly resourceId: string };

export type CharacterPartDefinition = {
  readonly id: CharacterPartId;
  readonly geometry: CharacterGeometryReference;
  readonly transform?: Partial<CharacterTransform>;
  readonly pivot?: Point;
  readonly renderOrder?: number;
  readonly children?: readonly CharacterPartDefinition[];
};

export type CharacterDefinition = {
  readonly id: CharacterId;
  readonly name: string;
  readonly root: CharacterPartDefinition;
};

export type CharacterResourceResolver = {
  readonly has: (resourceId: string) => boolean;
  readonly getGeometry: (resourceId: string) => GeometryNode;
};

export type CharacterBuilderOptions = {
  readonly maxParts?: number;
};

export type CharacterPartSnapshot = {
  readonly id: CharacterPartId;
  readonly transform: CharacterTransform;
  readonly pivot: Point;
  readonly renderOrder: number;
  readonly children: readonly CharacterPartSnapshot[];
};

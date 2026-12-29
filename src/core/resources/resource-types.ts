import type { GeometryNode } from '../geometry/types';

export type GraphicalResourceId = string;
export type GraphicalResourceInstanceId = string;

export type GraphicalResourceMetadata = {
  readonly source: 'project-generated' | 'authorized-local';
  readonly license?: string;
};

export type GraphicalResourceDefinition = {
  readonly id: GraphicalResourceId;
  readonly name: string;
  readonly type: 'geometry';
  readonly definition: GeometryNode;
  readonly metadata: GraphicalResourceMetadata;
};

export type GraphicalResourceInstance = {
  readonly instanceId: GraphicalResourceInstanceId;
  readonly resourceId: GraphicalResourceId;
  readonly definition: GeometryNode;
};

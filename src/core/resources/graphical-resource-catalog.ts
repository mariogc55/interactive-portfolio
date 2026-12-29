import { createInitialComposition } from '../geometry/composition';
import type { GraphicalResourceDefinition } from './resource-types';

export const graphicalResourceCatalog: readonly GraphicalResourceDefinition[] = [
  {
    id: 'rf002-geometric-emblem',
    name: 'RF-002 geometric emblem',
    type: 'geometry',
    definition: createInitialComposition()[0],
    metadata: {
      source: 'project-generated',
      license: 'Project source code',
    },
  },
];

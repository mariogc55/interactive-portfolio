import type { GeometryNode } from './types';

const accent = 0xff7900;
const transparent = 0x000000;

const transform = (x: number, y: number, rotation = 0, scaleX = 1, scaleY = 1) => ({
  x,
  y,
  rotation,
  scaleX,
  scaleY,
});

const style = (fill: number, opacity = 1) => ({
  fill,
  stroke: accent,
  strokeWidth: 2,
  opacity,
  visible: true,
});

export function createInitialComposition(): readonly GeometryNode[] {
  return [
    {
      id: 'rf002-composition',
      kind: 'group',
      transform: transform(0, 0),
      style: { opacity: 1, visible: true },
      children: [
        {
          id: 'rf002-circle',
          kind: 'circle',
          radius: 42,
          transform: transform(0, 0),
          style: style(transparent, 0.2),
        },
        {
          id: 'rf002-square',
          kind: 'square',
          size: 72,
          transform: transform(92, -58, Math.PI / 4),
          style: style(transparent, 0.18),
        },
        {
          id: 'rf002-triangle',
          kind: 'triangle',
          vertices: [
            { x: 0, y: -42 },
            { x: 42, y: 34 },
            { x: -42, y: 34 },
          ],
          transform: transform(-82, 74, -0.18),
          style: style(transparent, 0.16),
        },
      ],
    },
  ];
}

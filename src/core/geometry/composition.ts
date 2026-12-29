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

const style = (fill: number, opacity = 0.9, fillOpacity = 0) => ({
  fill,
  stroke: accent,
  fillOpacity,
  strokeWidth: 4,
  opacity,
  visible: true,
});

export function createInitialComposition(): readonly GeometryNode[] {
  return [
    {
      id: 'rf002-composition',
      kind: 'group',
      transform: transform(160, 160),
      style: { opacity: 1, visible: true },
      children: [
        {
          id: 'rf002-circle',
          kind: 'circle',
          radius: 90,
          transform: transform(0, 0),
          style: style(transparent, 0.9),
        },
        {
          id: 'rf002-square',
          kind: 'square',
          size: 200,
          transform: transform(0, 0, Math.PI / 4),
          style: style(transparent, 0.95),
        },
        {
          id: 'rf002-triangle',
          kind: 'triangle',
          vertices: [
            { x: 0, y: -70 },
            { x: 60.62, y: 35 },
            { x: -60.62, y: 35 },
          ],
          transform: transform(0, 0),
          style: style(transparent, 0.95),
        },
        {
          id: 'rf002-center',
          kind: 'circle',
          radius: 6,
          transform: transform(0, 0),
          style: style(accent, 1, 1),
        },
      ],
    },
  ];
}

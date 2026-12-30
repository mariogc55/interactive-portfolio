export type GeometryId = string;

export type Point = {
  readonly x: number;
  readonly y: number;
};

export type GeometryTransform = {
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly scaleX: number;
  readonly scaleY: number;
};

export type GeometryStyle = {
  readonly fill: number;
  readonly fillOpacity?: number;
  readonly stroke: number;
  readonly strokeWidth: number;
  readonly opacity: number;
  readonly visible: boolean;
};

export type GeometryPrimitive = {
  readonly id: GeometryId;
  readonly transform: GeometryTransform;
  readonly style: GeometryStyle;
} & (
  | { readonly kind: 'circle'; readonly radius: number }
  | { readonly kind: 'ellipse'; readonly radiusX: number; readonly radiusY: number }
  | { readonly kind: 'square'; readonly size: number }
  | { readonly kind: 'rectangle'; readonly width: number; readonly height: number }
  | {
      readonly kind: 'triangle';
      readonly vertices: readonly [Point, Point, Point];
    }
  | { readonly kind: 'polygon'; readonly sides: number; readonly radius: number }
  | { readonly kind: 'contour'; readonly points: readonly Point[]; readonly closed?: boolean }
  | { readonly kind: 'line'; readonly start: Point; readonly end: Point }
);

export type GeometryGroup = {
  readonly id: GeometryId;
  readonly kind: 'group';
  readonly transform: GeometryTransform;
  readonly style: Pick<GeometryStyle, 'opacity' | 'visible'>;
  readonly children: readonly GeometryNode[];
};

export type GeometryNode = GeometryPrimitive | GeometryGroup;

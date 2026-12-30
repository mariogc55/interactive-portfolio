import type { GeometryNode, GeometryPrimitive } from './types';

export type GeometryValidationResult = {
  readonly valid: boolean;
  readonly errors: readonly string[];
};

export function validateGeometry(node: GeometryNode): GeometryValidationResult {
  const errors = [
    ...validateTransform(node.transform),
    ...validateStyle(node.style),
    ...(node.kind === 'group' ? validateChildren(node.children) : validatePrimitive(node)),
  ];

  return { valid: errors.length === 0, errors };
}

function validateTransform(transform: GeometryNode['transform']): readonly string[] {
  const errors: string[] = [];

  if (![transform.x, transform.y, transform.rotation].every(Number.isFinite)) {
    errors.push('Transform coordinates and rotation must be finite numbers.');
  }
  if (![transform.scaleX, transform.scaleY].every((scale) => Number.isFinite(scale) && scale > 0)) {
    errors.push('Transform scales must be finite numbers greater than zero.');
  }

  return errors;
}

function validateStyle(style: GeometryNode['style']): readonly string[] {
  const errors: string[] = [];

  if ('fill' in style && !Number.isInteger(style.fill)) {
    errors.push('Fill color must be an integer color value.');
  }
  if ('stroke' in style && !Number.isInteger(style.stroke)) {
    errors.push('Stroke color must be an integer color value.');
  }
  if ('strokeWidth' in style && (!Number.isFinite(style.strokeWidth) || style.strokeWidth < 0)) {
    errors.push('Stroke width must be a finite non-negative number.');
  }
  if (
    'fillOpacity' in style &&
    style.fillOpacity !== undefined &&
    (!Number.isFinite(style.fillOpacity) || style.fillOpacity < 0 || style.fillOpacity > 1)
  ) {
    errors.push('Fill opacity must be a number between zero and one.');
  }
  if (!Number.isFinite(style.opacity) || style.opacity < 0 || style.opacity > 1) {
    errors.push('Opacity must be a number between zero and one.');
  }

  return errors;
}

function validatePrimitive(primitive: GeometryPrimitive): readonly string[] {
  switch (primitive.kind) {
    case 'circle':
      return primitive.radius > 0 && Number.isFinite(primitive.radius)
        ? []
        : ['Circle radius must be greater than zero.'];
    case 'ellipse':
      return primitive.radiusX > 0 && primitive.radiusY > 0
        ? []
        : ['Ellipse radii must be greater than zero.'];
    case 'square':
      return primitive.size > 0 ? [] : ['Square size must be greater than zero.'];
    case 'rectangle':
      return primitive.width > 0 && primitive.height > 0
        ? []
        : ['Rectangle dimensions must be greater than zero.'];
    case 'triangle':
      return primitive.vertices.every(
        (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
      )
        ? []
        : ['Triangle vertices must contain finite coordinates.'];
    case 'polygon':
      return primitive.sides >= 3 && Number.isInteger(primitive.sides) && primitive.radius > 0
        ? []
        : ['Polygons require at least three sides and a positive radius.'];
    case 'contour':
      return validateContour(primitive.points, primitive.closed ?? true);
    case 'line':
      return primitive.start.x !== primitive.end.x || primitive.start.y !== primitive.end.y
        ? []
        : ['Line endpoints must be different.'];
  }
}

function validateChildren(children: readonly GeometryNode[]): readonly string[] {
  return children.flatMap((child) => validateGeometry(child).errors);
}

function validateContour(
  points: readonly { x: number; y: number }[],
  closed: boolean,
): readonly string[] {
  if (points.length < (closed ? 3 : 2))
    return [
      closed
        ? 'Closed contours require at least three points.'
        : 'Open contours require at least two points.',
    ];
  if (!points.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y)))
    return ['Contour points must contain finite coordinates.'];
  if (closed && Math.abs(signedArea(points)) < Number.EPSILON)
    return ['Closed contours must enclose a non-zero area.'];
  return [];
}

function signedArea(points: readonly { x: number; y: number }[]): number {
  return (
    points.reduce((area, point, index) => {
      const next = points[(index + 1) % points.length];
      return area + point.x * next.y - next.x * point.y;
    }, 0) / 2
  );
}

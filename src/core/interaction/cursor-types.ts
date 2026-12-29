export type CursorAvailability = 'available' | 'unavailable';
export type CursorActivity = 'idle' | 'moving';
export type PointerDeviceType = 'mouse' | 'touch' | 'pen' | 'unknown';
export type PointerContactState = 'none' | 'active';

export type CursorCoordinates = {
  readonly clientX: number;
  readonly clientY: number;
  readonly localX: number;
  readonly localY: number;
  readonly normalizedX: number;
  readonly normalizedY: number;
  readonly width: number;
  readonly height: number;
};

export type CursorVector = {
  readonly x: number;
  readonly y: number;
};

export type CursorInteractionState = {
  readonly availability: CursorAvailability;
  readonly activity: CursorActivity;
  readonly inside: boolean;
  readonly coordinates?: CursorCoordinates;
  readonly velocity: CursorVector;
  readonly direction: CursorVector;
  readonly speed: number;
  readonly buttons: number;
  readonly pointerType: PointerDeviceType;
  readonly pointerId?: number;
  readonly contact: PointerContactState;
  readonly timestamp?: number;
};

export type CursorInteractionEventMap = {
  'cursor.enter': CursorInteractionState;
  'cursor.move': CursorInteractionState;
  'cursor.click': CursorInteractionState;
  'cursor.leave': CursorInteractionState;
  'cursor.cancel': CursorInteractionState;
  'cursor.reset': CursorInteractionState;
  'cursor.contact-ended': CursorInteractionState;
};

export type CursorBounds = {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
};

export type CursorSample = {
  readonly clientX: number;
  readonly clientY: number;
  readonly bounds: CursorBounds;
  readonly timestamp: number;
  readonly buttons?: number;
  readonly pointerId?: number;
  readonly pointerType?: PointerDeviceType;
};

export type CursorProximity = {
  readonly distance: number;
  readonly normalizedDistance: number;
  readonly withinRadius: boolean;
};

export function toCursorCoordinates(
  clientX: number,
  clientY: number,
  bounds: CursorBounds,
): CursorCoordinates {
  const width = Math.max(bounds.width, 1);
  const height = Math.max(bounds.height, 1);
  const localX = clientX - bounds.left;
  const localY = clientY - bounds.top;

  return {
    clientX,
    clientY,
    localX,
    localY,
    normalizedX: (localX / width) * 2 - 1,
    normalizedY: (localY / height) * 2 - 1,
    width,
    height,
  };
}

export function calculateCursorProximity(
  coordinates: CursorCoordinates,
  object: { readonly x: number; readonly y: number },
  radius: number,
): CursorProximity {
  const safeRadius = Math.max(radius, 0);
  const distance = Math.hypot(coordinates.localX - object.x, coordinates.localY - object.y);
  return {
    distance,
    normalizedDistance: safeRadius ? Math.min(distance / safeRadius, 1) : distance ? 1 : 0,
    withinRadius: distance <= safeRadius,
  };
}

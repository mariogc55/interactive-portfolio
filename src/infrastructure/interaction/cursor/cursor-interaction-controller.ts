import type { CursorInteractionModel } from '../../../core/interaction/cursor-interaction-model';
import type {
  CursorBounds,
  CursorInteractionEventMap,
  CursorSample,
  PointerDeviceType,
} from '../../../core/interaction/cursor-types';

export type InputCapabilities = {
  readonly pointerEvents: boolean;
  readonly mouse: boolean;
  readonly touch: boolean;
  readonly pen: boolean;
  readonly keyboard: boolean;
};

export type CursorInteractionControllerOptions<Events extends CursorInteractionEventMap> = {
  readonly element: HTMLElement;
  readonly model: CursorInteractionModel<Events>;
};

export class CursorInteractionController<Events extends CursorInteractionEventMap> {
  readonly capabilities: InputCapabilities;
  private readonly element: HTMLElement;
  private readonly model: CursorInteractionModel<Events>;
  private started = false;
  private frameId?: number;
  private pendingMove?: PointerEvent;
  private trackedPointer?: {
    readonly id: number;
    readonly type: PointerDeviceType;
    readonly contact: boolean;
  };

  constructor(options: CursorInteractionControllerOptions<Events>) {
    this.element = options.element;
    this.model = options.model;
    this.capabilities = detectInputCapabilities();
  }

  start(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.element.addEventListener('pointerenter', this.handleEnter, { passive: true });
    this.element.addEventListener('pointerdown', this.handleDown, { passive: true });
    this.element.addEventListener('pointermove', this.handleMove, { passive: true });
    this.element.addEventListener('pointerup', this.handleUp, { passive: true });
    this.element.addEventListener('pointerleave', this.handleLeave, { passive: true });
    this.element.addEventListener('pointercancel', this.handleCancel, { passive: true });
    window.addEventListener('blur', this.handleBlur, { passive: true });
  }

  stop(): void {
    if (!this.started) {
      return;
    }
    this.started = false;
    this.cancelPendingMove();
    this.element.removeEventListener('pointerenter', this.handleEnter);
    this.element.removeEventListener('pointerdown', this.handleDown);
    this.element.removeEventListener('pointermove', this.handleMove);
    this.element.removeEventListener('pointerup', this.handleUp);
    this.element.removeEventListener('pointerleave', this.handleLeave);
    this.element.removeEventListener('pointercancel', this.handleCancel);
    window.removeEventListener('blur', this.handleBlur);
    this.trackedPointer = undefined;
    this.model.reset();
  }

  private readonly handleEnter = (event: PointerEvent): void => {
    const type = getPointerType(event);
    if (!isHoverPointer(type)) {
      return;
    }
    if (this.trackedPointer?.contact) {
      return;
    }
    this.trackedPointer = { id: event.pointerId, type, contact: false };
    this.model.enter(this.toSample(event, type));
  };

  private readonly handleDown = (event: PointerEvent): void => {
    const type = getPointerType(event);
    if (!this.canTrack(event.pointerId, true)) {
      return;
    }
    this.trackedPointer = { id: event.pointerId, type, contact: true };
    this.model.click(this.toSample(event, type));
  };

  private readonly handleMove = (event: PointerEvent): void => {
    const type = getPointerType(event);
    if (this.trackedPointer?.contact && !this.isTracked(event)) {
      return;
    }
    if (type === 'touch' && !this.trackedPointer) {
      return;
    }
    if (!this.trackedPointer || !this.isTracked(event)) {
      this.trackedPointer = { id: event.pointerId, type, contact: false };
      this.model.enter(this.toSample(event, type));
    }
    this.pendingMove = event;
    if (this.frameId !== undefined) {
      return;
    }
    this.frameId = requestAnimationFrame(() => {
      this.frameId = undefined;
      const pendingMove = this.pendingMove;
      this.pendingMove = undefined;
      if (pendingMove && this.started && this.isTracked(pendingMove)) {
        this.model.move(this.toSample(pendingMove, getPointerType(pendingMove)));
      }
    });
  };

  private readonly handleUp = (event: PointerEvent): void => {
    if (!this.isTracked(event)) {
      return;
    }
    this.cancelPendingMove();
    const type = getPointerType(event);
    this.model.release(type, event.timeStamp || Date.now());
    if (type === 'touch') {
      this.trackedPointer = undefined;
    } else {
      this.trackedPointer = { id: event.pointerId, type, contact: false };
    }
  };

  private readonly handleLeave = (event: PointerEvent): void => {
    if (!this.isTracked(event)) {
      return;
    }
    const type = getPointerType(event);
    if (isHoverPointer(type)) {
      this.cancelPendingMove();
      this.model.leave(event.timeStamp || Date.now());
      this.trackedPointer = undefined;
    }
  };

  private readonly handleCancel = (event: PointerEvent): void => {
    if (!this.isTracked(event)) {
      return;
    }
    this.cancelPendingMove();
    this.model.cancel(event.timeStamp || Date.now());
    this.trackedPointer = undefined;
  };

  private readonly handleBlur = (): void => {
    this.cancelPendingMove();
    this.model.cancel(Date.now());
    this.trackedPointer = undefined;
  };

  private toSample(event: PointerEvent, pointerType: PointerDeviceType): CursorSample {
    return {
      clientX: event.clientX,
      clientY: event.clientY,
      bounds: getBounds(this.element),
      timestamp: event.timeStamp || Date.now(),
      buttons: event.buttons,
      pointerId: event.pointerId,
      pointerType,
    };
  }

  private canTrack(pointerId: number, contact = false): boolean {
    return (
      this.trackedPointer === undefined ||
      this.trackedPointer.id === pointerId ||
      (contact && !this.trackedPointer.contact)
    );
  }

  private isTracked(event: PointerEvent): boolean {
    return this.trackedPointer?.id === event.pointerId;
  }

  private cancelPendingMove(): void {
    if (this.frameId !== undefined) {
      cancelAnimationFrame(this.frameId);
      this.frameId = undefined;
    }
    this.pendingMove = undefined;
  }
}

export function detectInputCapabilities(): InputCapabilities {
  const pointerEvents = typeof window !== 'undefined' && 'PointerEvent' in window;
  const touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0;
  const anyHover =
    typeof window !== 'undefined' && window.matchMedia?.('(any-hover: hover)').matches;
  const anyFinePointer =
    typeof window !== 'undefined' && window.matchMedia?.('(any-pointer: fine)').matches;

  return {
    pointerEvents,
    mouse: Boolean(anyHover || anyFinePointer),
    touch: touchPoints > 0 || Boolean(typeof window !== 'undefined' && 'ontouchstart' in window),
    pen: pointerEvents,
    keyboard: true,
  };
}

function getPointerType(event: PointerEvent): PointerDeviceType {
  if (
    event.pointerType === 'mouse' ||
    event.pointerType === 'touch' ||
    event.pointerType === 'pen'
  ) {
    return event.pointerType;
  }
  return 'unknown';
}

function isHoverPointer(type: PointerDeviceType): boolean {
  return type === 'mouse' || type === 'pen' || type === 'unknown';
}

function getBounds(element: HTMLElement): CursorBounds {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

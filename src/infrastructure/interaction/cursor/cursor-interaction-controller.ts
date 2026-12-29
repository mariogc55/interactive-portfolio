import type { CursorInteractionModel } from '../../../core/interaction/cursor-interaction-model';
import type {
  CursorBounds,
  CursorInteractionEventMap,
  CursorSample,
} from '../../../core/interaction/cursor-types';

export type CursorInteractionControllerOptions<Events extends CursorInteractionEventMap> = {
  readonly element: HTMLElement;
  readonly model: CursorInteractionModel<Events>;
};

export class CursorInteractionController<Events extends CursorInteractionEventMap> {
  private readonly element: HTMLElement;
  private readonly model: CursorInteractionModel<Events>;
  private started = false;
  private frameId?: number;
  private pendingMove?: PointerEvent;

  constructor(options: CursorInteractionControllerOptions<Events>) {
    this.element = options.element;
    this.model = options.model;
  }

  start(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.element.addEventListener('pointerenter', this.handleEnter, { passive: true });
    this.element.addEventListener('pointermove', this.handleMove, { passive: true });
    this.element.addEventListener('pointerdown', this.handleClick, { passive: true });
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
    this.element.removeEventListener('pointermove', this.handleMove);
    this.element.removeEventListener('pointerdown', this.handleClick);
    this.element.removeEventListener('pointerleave', this.handleLeave);
    this.element.removeEventListener('pointercancel', this.handleCancel);
    window.removeEventListener('blur', this.handleBlur);
    this.model.reset();
  }

  private readonly handleEnter = (event: PointerEvent): void => {
    if (!isMousePointer(event)) {
      return;
    }
    this.model.enter(this.toSample(event));
  };

  private readonly handleMove = (event: PointerEvent): void => {
    if (!isMousePointer(event)) {
      return;
    }
    this.pendingMove = event;
    if (this.frameId !== undefined) {
      return;
    }
    this.frameId = requestAnimationFrame(() => {
      this.frameId = undefined;
      const pendingMove = this.pendingMove;
      this.pendingMove = undefined;
      if (pendingMove && this.started) {
        this.model.move(this.toSample(pendingMove));
      }
    });
  };

  private readonly handleClick = (event: PointerEvent): void => {
    if (isMousePointer(event)) {
      this.model.click(this.toSample(event));
    }
  };

  private readonly handleLeave = (event: PointerEvent): void => {
    if (isMousePointer(event)) {
      this.cancelPendingMove();
      this.model.leave(event.timeStamp || Date.now());
    }
  };

  private readonly handleCancel = (event: PointerEvent): void => {
    if (isMousePointer(event)) {
      this.cancelPendingMove();
      this.model.cancel(event.timeStamp || Date.now());
    }
  };

  private readonly handleBlur = (): void => {
    this.cancelPendingMove();
    this.model.cancel(Date.now());
  };

  private toSample(event: PointerEvent): CursorSample {
    return {
      clientX: event.clientX,
      clientY: event.clientY,
      bounds: getBounds(this.element),
      timestamp: event.timeStamp || Date.now(),
      buttons: event.buttons,
    };
  }

  private cancelPendingMove(): void {
    if (this.frameId !== undefined) {
      cancelAnimationFrame(this.frameId);
      this.frameId = undefined;
    }
    this.pendingMove = undefined;
  }
}

function isMousePointer(event: PointerEvent): boolean {
  return event.pointerType === 'mouse' || event.pointerType === '';
}

function getBounds(element: HTMLElement): CursorBounds {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

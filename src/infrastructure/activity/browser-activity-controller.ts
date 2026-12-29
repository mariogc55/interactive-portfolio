import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import { ActivityVisibilityManager } from '../../core/activity/activity-visibility-manager';

export type BrowserActivityControllerOptions = {
  readonly eventBus: EventBus<PortfolioEventMap>;
  readonly manager: ActivityVisibilityManager<PortfolioEventMap>;
  readonly document?: Document;
  readonly window?: Window;
};

export class BrowserActivityController {
  private readonly eventBus: EventBus<PortfolioEventMap>;
  private readonly manager: ActivityVisibilityManager<PortfolioEventMap>;
  private readonly document: Document;
  private readonly window: Window;
  private started = false;
  private readonly unsubscribe: Array<() => void> = [];

  constructor(options: BrowserActivityControllerOptions) {
    this.eventBus = options.eventBus;
    this.manager = options.manager;
    this.document = options.document ?? document;
    this.window = options.window ?? window;
  }

  start(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.manager.start();
    this.unsubscribe.push(
      this.eventBus.subscribe('cursor.enter', () => this.manager.recordActivity('pointer')),
      this.eventBus.subscribe('cursor.move', (state) =>
        this.manager.recordActivity(pointerActivitySource(state.pointerType)),
      ),
      this.eventBus.subscribe('cursor.click', (state) =>
        this.manager.recordActivity(pointerActivitySource(state.pointerType)),
      ),
    );
    this.window.addEventListener('keydown', this.handleKeyboard, { passive: true });
    this.window.addEventListener('scroll', this.handleScroll, { passive: true });
    this.window.addEventListener('focus', this.handleFocus, { passive: true });
    this.window.addEventListener('blur', this.handleBlur, { passive: true });
    this.document.addEventListener('visibilitychange', this.handleVisibility, { passive: true });
  }

  stop(): void {
    if (!this.started) {
      return;
    }
    this.started = false;
    for (const unsubscribe of this.unsubscribe.splice(0)) {
      unsubscribe();
    }
    this.window.removeEventListener('keydown', this.handleKeyboard);
    this.window.removeEventListener('scroll', this.handleScroll);
    this.window.removeEventListener('focus', this.handleFocus);
    this.window.removeEventListener('blur', this.handleBlur);
    this.document.removeEventListener('visibilitychange', this.handleVisibility);
  }

  private readonly handleKeyboard = (): void => {
    this.manager.recordActivity('keyboard');
  };

  private readonly handleScroll = (): void => {
    this.manager.recordActivity('scroll');
  };

  private readonly handleFocus = (): void => {
    this.manager.setFocus('focused');
  };

  private readonly handleBlur = (): void => {
    this.manager.setFocus('blurred');
  };

  private readonly handleVisibility = (): void => {
    this.manager.setVisibility(this.document.visibilityState === 'hidden' ? 'hidden' : 'visible');
  };
}

function pointerActivitySource(pointerType: 'mouse' | 'touch' | 'pen' | 'unknown') {
  if (pointerType === 'touch') return 'touch' as const;
  if (pointerType === 'pen') return 'pen' as const;
  return 'pointer' as const;
}

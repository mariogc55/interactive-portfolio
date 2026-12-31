import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import {
  calculateScrollAnimationValues,
  calculateScrollProgress,
} from '../../core/scroll/scroll-animation-model';

export type ScrollAnimationControllerOptions = {
  readonly container: HTMLElement;
  readonly eventBus?: EventBus<PortfolioEventMap>;
  readonly window?: Window;
  readonly document?: Document;
};

export class ScrollAnimationController {
  private readonly container: HTMLElement;
  private readonly browserWindow: Window;
  private readonly browserDocument: Document;
  private readonly sections: readonly HTMLElement[];
  private readonly eventBus?: EventBus<PortfolioEventMap>;
  private readonly visible = new Set<HTMLElement>();
  private readonly unsubscribeActivity?: () => void;
  private observer?: IntersectionObserver;
  private frame?: number;
  private started = false;
  private allowed = true;

  constructor(options: ScrollAnimationControllerOptions) {
    this.container = options.container;
    this.browserWindow = options.window ?? window;
    this.browserDocument = options.document ?? document;
    this.eventBus = options.eventBus;
    this.sections = [...this.container.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement && child.tagName === 'SECTION',
    );
    this.unsubscribeActivity = this.eventBus?.subscribe('activity.state-changed', (state) => {
      this.setAllowed(
        state.visibility === 'visible' &&
          state.focus === 'focused' &&
          !state.manualPaused &&
          !state.reducedMotion,
      );
    });
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    this.allowed =
      !this.browserWindow.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
      this.browserDocument.visibilityState !== 'hidden';
    this.browserWindow.addEventListener('scroll', this.handleScroll, { passive: true });
    this.browserWindow.addEventListener('resize', this.handleResize, { passive: true });
    this.browserDocument.addEventListener('visibilitychange', this.handleVisibility, {
      passive: true,
    });
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.visible.add(entry.target as HTMLElement);
          else this.visible.delete(entry.target as HTMLElement);
        }
        this.requestFrame();
      });
      for (const section of this.sections) this.observer.observe(section);
    } else {
      for (const section of this.sections) this.visible.add(section);
    }
    this.requestFrame();
  }

  pause(): void {
    this.setAllowed(false);
  }

  resume(): void {
    this.setAllowed(true);
  }

  destroy(): void {
    if (!this.started) {
      this.unsubscribeActivity?.();
      return;
    }
    this.started = false;
    if (this.frame !== undefined) this.browserWindow.cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.browserWindow.removeEventListener('scroll', this.handleScroll);
    this.browserWindow.removeEventListener('resize', this.handleResize);
    this.browserDocument.removeEventListener('visibilitychange', this.handleVisibility);
    this.observer?.disconnect();
    this.observer = undefined;
    this.unsubscribeActivity?.();
    this.resetSections();
    this.visible.clear();
  }

  private readonly handleScroll = (): void => this.requestFrame();
  private readonly handleResize = (): void => this.requestFrame();
  private readonly handleVisibility = (): void => {
    this.setAllowed(this.browserDocument.visibilityState !== 'hidden');
  };

  private setAllowed(allowed: boolean): void {
    this.allowed = allowed;
    if (!allowed) this.resetSections();
    else this.requestFrame();
  }

  private requestFrame(): void {
    if (!this.started || this.frame !== undefined) return;
    this.frame = this.browserWindow.requestAnimationFrame(() => {
      this.frame = undefined;
      this.render();
    });
  }

  private render(): void {
    if (!this.allowed) return;
    const viewportHeight = this.browserWindow.innerHeight;
    for (const section of this.sections) {
      if (this.observer && !this.visible.has(section)) {
        this.resetSection(section);
        continue;
      }
      const rect = section.getBoundingClientRect();
      const values = calculateScrollAnimationValues(
        calculateScrollProgress({ top: rect.top, height: rect.height, viewportHeight }),
      );
      section.style.setProperty('--scroll-progress', String(values.progress));
      section.style.setProperty('--scroll-translate-y', `${values.translateY}px`);
      section.style.setProperty('--scroll-opacity', String(values.opacity));
      section.style.setProperty('--scroll-scale', String(values.scale));
    }
  }

  private resetSections(): void {
    for (const section of this.sections) this.resetSection(section);
  }

  private resetSection(section: HTMLElement): void {
    section.style.removeProperty('--scroll-progress');
    section.style.removeProperty('--scroll-translate-y');
    section.style.removeProperty('--scroll-opacity');
    section.style.removeProperty('--scroll-scale');
  }
}

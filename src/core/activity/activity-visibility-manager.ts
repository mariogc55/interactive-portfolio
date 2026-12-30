import type { EventBus } from '../events/event-bus';
import type {
  ActivityEventMap,
  ActivitySource,
  ActivityVisibilityState,
  BrowserFocus,
  PageVisibility,
} from './activity-visibility-types';

export const DEFAULT_INACTIVITY_TIMEOUT_MS = 30_000;

export type ActivityVisibilityManagerOptions<Events extends ActivityEventMap> = {
  readonly eventBus?: EventBus<Events>;
  readonly inactivityTimeoutMs?: number;
  readonly now?: () => number;
  readonly setTimeout?: (
    callback: () => void,
    delay: number,
  ) => ReturnType<typeof globalThis.setTimeout>;
  readonly clearTimeout?: (handle: ReturnType<typeof globalThis.setTimeout>) => void;
};

export class ActivityVisibilityManager<Events extends ActivityEventMap> {
  private readonly eventBus?: EventBus<Events>;
  private readonly inactivityTimeoutMs: number;
  private readonly now: () => number;
  private readonly schedule: (
    callback: () => void,
    delay: number,
  ) => ReturnType<typeof globalThis.setTimeout>;
  private readonly cancel: (handle: ReturnType<typeof globalThis.setTimeout>) => void;
  private state: ActivityVisibilityState = createInitialState();
  private inactivityTimer?: ReturnType<typeof globalThis.setTimeout>;

  constructor(options: ActivityVisibilityManagerOptions<Events> = {}) {
    this.eventBus = options.eventBus;
    this.inactivityTimeoutMs = options.inactivityTimeoutMs ?? DEFAULT_INACTIVITY_TIMEOUT_MS;
    if (!Number.isFinite(this.inactivityTimeoutMs) || this.inactivityTimeoutMs <= 0) {
      throw new Error('Inactivity timeout must be a finite positive number.');
    }
    this.now = options.now ?? Date.now;
    this.schedule =
      options.setTimeout ?? ((callback, delay) => globalThis.setTimeout(callback, delay));
    this.cancel = options.clearTimeout ?? ((handle) => globalThis.clearTimeout(handle));
  }

  get currentState(): ActivityVisibilityState {
    return this.state;
  }

  get isDestroyed(): boolean {
    return this.state.destroyed;
  }

  start(): void {
    this.assertAlive();
    this.scheduleInactivityCheck();
    this.publishState();
  }

  recordActivity(source: ActivitySource, timestamp = this.now()): void {
    if (this.state.destroyed) {
      return;
    }
    this.state = {
      ...this.state,
      activity: 'active',
      lastActivityAt: timestamp,
      inactiveSince: undefined,
    };
    this.eventBus?.publish('activity.detected', { source, timestamp });
    this.publishState();
    this.scheduleInactivityCheck();
  }

  setVisibility(visibility: PageVisibility, timestamp = this.now()): void {
    this.assertAlive();
    this.state = { ...this.state, visibility };
    this.eventBus?.publish('visibility.changed', { visibility, timestamp });
    this.publishState();
    if (visibility === 'hidden') {
      this.cancelInactivityCheck();
    } else {
      this.scheduleInactivityCheck();
    }
  }

  setFocus(focus: BrowserFocus, timestamp = this.now()): void {
    this.assertAlive();
    this.state = { ...this.state, focus };
    this.eventBus?.publish('focus.changed', { focus, timestamp });
    this.publishState();
  }

  setSceneAvailable(available: boolean): void {
    this.assertAlive();
    this.state = { ...this.state, sceneAvailable: available };
    this.publishState();
  }

  setManualPaused(paused: boolean): void {
    this.assertAlive();
    this.state = { ...this.state, manualPaused: paused };
    this.publishState();
  }

  setReducedMotion(reducedMotion: boolean): void {
    this.assertAlive();
    this.state = { ...this.state, reducedMotion };
    this.publishState();
  }

  destroy(): void {
    if (this.state.destroyed) {
      return;
    }
    this.cancelInactivityCheck();
    this.state = { ...this.state, destroyed: true, sceneAvailable: false };
    this.publishState();
  }

  private scheduleInactivityCheck(): void {
    this.cancelInactivityCheck();
    if (
      this.state.destroyed ||
      this.state.visibility === 'hidden' ||
      this.state.lastActivityAt === undefined
    ) {
      return;
    }
    const elapsed = Math.max(this.now() - this.state.lastActivityAt, 0);
    const delay = Math.max(this.inactivityTimeoutMs - elapsed, 0);
    this.inactivityTimer = this.schedule(() => this.markInactiveIfDue(), delay);
  }

  private markInactiveIfDue(): void {
    this.inactivityTimer = undefined;
    if (
      this.state.destroyed ||
      this.state.visibility === 'hidden' ||
      this.state.lastActivityAt === undefined
    ) {
      return;
    }
    const elapsed = this.now() - this.state.lastActivityAt;
    if (elapsed < this.inactivityTimeoutMs) {
      this.scheduleInactivityCheck();
      return;
    }
    this.state = {
      ...this.state,
      activity: 'inactive',
      inactiveSince: this.state.lastActivityAt + this.inactivityTimeoutMs,
    };
    this.publishState();
  }

  private cancelInactivityCheck(): void {
    if (this.inactivityTimer !== undefined) {
      this.cancel(this.inactivityTimer);
      this.inactivityTimer = undefined;
    }
  }

  private publishState(): void {
    this.state = {
      ...this.state,
      decorativeAnimationAllowed:
        !this.state.destroyed &&
        this.state.sceneAvailable &&
        this.state.visibility === 'visible' &&
        this.state.focus === 'focused' &&
        !this.state.manualPaused &&
        !this.state.reducedMotion,
    };
    this.eventBus?.publish('activity.state-changed', this.state);
  }

  private assertAlive(): void {
    if (this.state.destroyed) {
      throw new Error('Activity visibility manager has been destroyed.');
    }
  }
}

function createInitialState(): ActivityVisibilityState {
  return {
    activity: 'active',
    visibility: 'visible',
    focus: 'focused',
    sceneAvailable: false,
    manualPaused: false,
    reducedMotion: false,
    destroyed: false,
    decorativeAnimationAllowed: false,
  };
}

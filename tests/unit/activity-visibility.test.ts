import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/events/event-bus';
import { ActivityVisibilityManager } from '../../src/core/activity/activity-visibility-manager';
import type { PortfolioEventMap } from '../../src/core/events/event-types';
import { BrowserActivityController } from '../../src/infrastructure/activity/browser-activity-controller';

describe('ActivityVisibilityManager', () => {
  it('marks inactivity at the configured threshold and reactivates on input', () => {
    let now = 0;
    let nextTimer = 0;
    const timers = new Map<number, () => void>();
    const manager = new ActivityVisibilityManager<PortfolioEventMap>({
      inactivityTimeoutMs: 1000,
      now: () => now,
      setTimeout: (callback) => {
        const id = ++nextTimer;
        timers.set(id, callback);
        return id as unknown as ReturnType<typeof setTimeout>;
      },
      clearTimeout: (handle) => timers.delete(handle as unknown as number),
    });

    manager.start();
    manager.setSceneAvailable(true);
    manager.recordActivity('pointer');
    expect(manager.currentState.activity).toBe('active');

    now = 999;
    for (const callback of [...timers.values()]) callback();
    expect(manager.currentState.activity).toBe('active');

    now = 1000;
    for (const callback of [...timers.values()]) callback();
    expect(manager.currentState.activity).toBe('inactive');
    expect(manager.currentState.inactiveSince).toBe(1000);

    manager.recordActivity('keyboard', now);
    expect(manager.currentState.activity).toBe('active');
    expect(manager.currentState.inactiveSince).toBeUndefined();
  });

  it('keeps visibility, focus, manual pause and reduced motion as distinct states', () => {
    const manager = new ActivityVisibilityManager<PortfolioEventMap>();
    manager.setSceneAvailable(true);
    expect(manager.currentState.decorativeAnimationAllowed).toBe(true);

    manager.setVisibility('hidden');
    expect(manager.currentState.visibility).toBe('hidden');
    expect(manager.currentState.decorativeAnimationAllowed).toBe(false);

    manager.setVisibility('visible');
    manager.setFocus('blurred');
    expect(manager.currentState.visibility).toBe('visible');
    expect(manager.currentState.focus).toBe('blurred');
    expect(manager.currentState.decorativeAnimationAllowed).toBe(false);

    manager.setFocus('focused');
    manager.setManualPaused(true);
    expect(manager.currentState.decorativeAnimationAllowed).toBe(false);
    manager.setManualPaused(false);
    manager.setReducedMotion(true);
    expect(manager.currentState.reducedMotion).toBe(true);
    expect(manager.currentState.decorativeAnimationAllowed).toBe(false);
  });

  it('publishes typed state and visibility events and cleans timers on destroy', () => {
    const eventBus = new EventBus<PortfolioEventMap>();
    const stateChanges = vi.fn();
    const visibilityChanges = vi.fn();
    eventBus.subscribe('activity.state-changed', stateChanges);
    eventBus.subscribe('visibility.changed', visibilityChanges);
    const manager = new ActivityVisibilityManager<PortfolioEventMap>({ eventBus });

    manager.start();
    manager.setVisibility('hidden', 10);
    manager.setVisibility('visible', 20);
    manager.destroy();
    manager.recordActivity('scroll', 30);

    expect(stateChanges).toHaveBeenCalled();
    expect(visibilityChanges).toHaveBeenCalledTimes(2);
    expect(manager.currentState.destroyed).toBe(true);
    expect(() => manager.setFocus('focused')).toThrow('destroyed');
  });

  it('connects browser activity listeners idempotently and removes them on stop', () => {
    const eventBus = new EventBus<PortfolioEventMap>();
    const browserWindow = new EventTarget() as unknown as Window;
    const browserDocument = new EventTarget() as unknown as Document;
    let visibilityState: DocumentVisibilityState = 'visible';
    Object.defineProperty(browserDocument, 'visibilityState', {
      configurable: true,
      get: () => visibilityState,
    });
    const manager = new ActivityVisibilityManager<PortfolioEventMap>({ eventBus });
    const controller = new BrowserActivityController({
      eventBus,
      manager,
      window: browserWindow,
      document: browserDocument,
    });

    controller.start();
    controller.start();
    browserWindow.dispatchEvent(new Event('keydown'));
    browserWindow.dispatchEvent(new Event('scroll'));
    browserWindow.dispatchEvent(new Event('blur'));
    visibilityState = 'hidden';
    browserDocument.dispatchEvent(new Event('visibilitychange'));
    expect(manager.currentState.visibility).toBe('hidden');
    expect(manager.currentState.focus).toBe('blurred');

    controller.stop();
    visibilityState = 'visible';
    browserDocument.dispatchEvent(new Event('visibilitychange'));
    browserWindow.dispatchEvent(new Event('focus'));
    expect(manager.currentState.visibility).toBe('hidden');
    expect(manager.currentState.focus).toBe('blurred');
  });
});

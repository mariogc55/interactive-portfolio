import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/events/event-bus';
import { CursorInteractionModel } from '../../src/core/interaction/cursor-interaction-model';
import type {
  CursorCoordinates,
  CursorInteractionEventMap,
  CursorSample,
} from '../../src/core/interaction/cursor-types';
import { calculateCursorProximity } from '../../src/core/interaction/cursor-types';
import { CursorInteractionController } from '../../src/infrastructure/interaction/cursor/cursor-interaction-controller';

const bounds = { left: 10, top: 20, width: 200, height: 100 } as const;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CursorInteractionModel', () => {
  it('converts client coordinates to local and normalized coordinates', () => {
    const model = new CursorInteractionModel<CursorInteractionEventMap>();
    const state = model.move(sample(110, 70, 1000));

    expect(state.coordinates).toMatchObject({
      localX: 100,
      localY: 50,
      normalizedX: 0,
      normalizedY: 0,
    });
    expect(state.availability).toBe('available');
    expect(state.inside).toBe(true);
  });

  it('calculates velocity and direction from successive samples', () => {
    const model = new CursorInteractionModel<CursorInteractionEventMap>();
    model.move(sample(20, 30, 1000));
    const state = model.move(sample(40, 20, 1100));

    expect(state.velocity.x).toBeCloseTo(200);
    expect(state.velocity.y).toBeCloseTo(-100);
    expect(state.direction.x).toBeCloseTo(0.8944, 3);
    expect(state.direction.y).toBeCloseTo(-0.4472, 3);
    expect(state.speed).toBeCloseTo(Math.hypot(200, 100));
    expect(state.activity).toBe('moving');
  });

  it('reports proximity to an object in the same local coordinate space', () => {
    const coordinates: CursorCoordinates = {
      ...modelCoordinates(30, 40),
      clientX: 30,
      clientY: 40,
    };
    const proximity = calculateCursorProximity(coordinates, { x: 35, y: 44 }, 10);

    expect(proximity.distance).toBeCloseTo(6.403);
    expect(proximity.normalizedDistance).toBeCloseTo(0.6403, 3);
    expect(proximity.withinRadius).toBe(true);
  });

  it('publishes enter, click and reset events and restores the reference state', () => {
    const eventBus = new EventBus<CursorInteractionEventMap>();
    const events = vi.fn();
    eventBus.subscribe('cursor.enter', events);
    eventBus.subscribe('cursor.click', events);
    eventBus.subscribe('cursor.leave', events);
    eventBus.subscribe('cursor.reset', events);
    const model = new CursorInteractionModel({ eventBus });

    model.enter(sample(30, 40, 1000));
    model.click(sample(35, 45, 1010));
    const state = model.leave(1020);

    expect(events).toHaveBeenCalledTimes(3);
    expect(state).toMatchObject({
      availability: 'unavailable',
      activity: 'idle',
      inside: false,
      speed: 0,
    });
    expect(state.coordinates).toBeUndefined();
  });
});

describe('CursorInteractionController', () => {
  it('limits pointer moves to an animation frame and removes listeners on stop', async () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 0),
    );
    vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
    const element = document.createElement('div');
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
      ...bounds,
      right: 210,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });
    const eventBus = new EventBus<CursorInteractionEventMap>();
    const moves = vi.fn();
    eventBus.subscribe('cursor.move', moves);
    const model = new CursorInteractionModel({ eventBus });
    const controller = new CursorInteractionController({ element, model });

    controller.start();
    controller.start();
    element.dispatchEvent(pointerEvent('pointerenter', 30, 40, 1));
    element.dispatchEvent(pointerEvent('pointermove', 40, 50, 2));
    element.dispatchEvent(pointerEvent('pointermove', 60, 70, 3));
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(moves).toHaveBeenCalledOnce();
    expect(moves.mock.calls[0][0].coordinates).toMatchObject({ localX: 50, localY: 50 });

    controller.stop();
    element.dispatchEvent(pointerEvent('pointermove', 80, 90, 4));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(moves).toHaveBeenCalledOnce();
  });

  it('handles click, leave, cancel and focus loss without duplicating listeners', () => {
    const element = document.createElement('div');
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
      ...bounds,
      right: 210,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });
    const eventBus = new EventBus<CursorInteractionEventMap>();
    const clicks = vi.fn();
    const leaves = vi.fn();
    const cancels = vi.fn();
    const resets = vi.fn();
    eventBus.subscribe('cursor.click', clicks);
    eventBus.subscribe('cursor.leave', leaves);
    eventBus.subscribe('cursor.cancel', cancels);
    eventBus.subscribe('cursor.reset', resets);
    const controller = new CursorInteractionController({
      element,
      model: new CursorInteractionModel({ eventBus }),
    });

    controller.start();
    controller.start();
    element.dispatchEvent(pointerEvent('pointerenter', 30, 40, 1));
    element.dispatchEvent(pointerEvent('pointerdown', 30, 40, 2));
    element.dispatchEvent(pointerEvent('pointerleave', 30, 40, 3));
    element.dispatchEvent(pointerEvent('pointercancel', 30, 40, 4));
    window.dispatchEvent(new Event('blur'));
    controller.stop();
    controller.stop();

    expect(clicks).toHaveBeenCalledOnce();
    expect(leaves).toHaveBeenCalledOnce();
    expect(cancels).toHaveBeenCalledOnce();
    expect(resets).toHaveBeenCalledOnce();
  });

  it('uses the first active touch contact, supports pen input and resets on pointerup', () => {
    const element = document.createElement('div');
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
      ...bounds,
      right: 210,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });
    const eventBus = new EventBus<CursorInteractionEventMap>();
    const clicks = vi.fn();
    const resets = vi.fn();
    eventBus.subscribe('cursor.click', clicks);
    eventBus.subscribe('cursor.reset', resets);
    const model = new CursorInteractionModel({ eventBus });
    const controller = new CursorInteractionController({ element, model });

    controller.start();
    element.dispatchEvent(pointerEvent('pointerdown', 30, 40, 1, 'touch', 1));
    element.dispatchEvent(pointerEvent('pointerdown', 60, 70, 2, 'touch', 2));
    element.dispatchEvent(pointerEvent('pointermove', 70, 80, 3, 'touch', 2));
    element.dispatchEvent(pointerEvent('pointerup', 70, 80, 4, 'touch', 2));

    expect(clicks).toHaveBeenCalledOnce();
    expect(model.currentState.pointerId).toBe(1);
    expect(model.currentState.contact).toBe('active');

    element.dispatchEvent(pointerEvent('pointerup', 30, 40, 5, 'touch', 1));
    expect(resets).toHaveBeenCalledOnce();

    element.dispatchEvent(pointerEvent('pointerenter', 50, 60, 6, 'pen', 3));
    expect(model.currentState.pointerType).toBe('pen');
    controller.stop();
  });
});

function sample(clientX: number, clientY: number, timestamp: number): CursorSample {
  return { clientX, clientY, bounds, timestamp };
}

function pointerEvent(
  type: string,
  clientX: number,
  clientY: number,
  timeStamp: number,
  pointerType = 'mouse',
  pointerId = 1,
): Event {
  const event = new Event(type);
  Object.defineProperties(event, {
    clientX: { value: clientX },
    clientY: { value: clientY },
    pointerType: { value: pointerType },
    pointerId: { value: pointerId },
    buttons: { value: 0 },
    timeStamp: { value: timeStamp },
  });
  return event;
}

function modelCoordinates(
  localX: number,
  localY: number,
): Omit<CursorCoordinates, 'clientX' | 'clientY'> {
  return {
    localX,
    localY,
    normalizedX: 0,
    normalizedY: 0,
    width: 200,
    height: 100,
  };
}

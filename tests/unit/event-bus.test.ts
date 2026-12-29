import { describe, expect, it, vi } from 'vitest';
import { EventBus, EventDispatchError } from '../../src/core/events/event-bus';

type TestEvents = {
  parent: { readonly value: number };
  child: { readonly value: number };
};

describe('EventBus', () => {
  it('publishes typed payloads to subscribers in registration order', () => {
    const bus = new EventBus<TestEvents>();
    const received: string[] = [];

    bus.subscribe('parent', ({ value }) => received.push(`first:${value}`));
    bus.subscribe('parent', ({ value }) => received.push(`second:${value}`));

    bus.publish('parent', { value: 7 });

    expect(received).toEqual(['first:7', 'second:7']);
  });

  it('does nothing without subscribers and isolates independent instances', () => {
    const first = new EventBus<TestEvents>();
    const second = new EventBus<TestEvents>();
    const handler = vi.fn();

    second.subscribe('parent', handler);
    first.publish('parent', { value: 1 });

    expect(handler).not.toHaveBeenCalled();
    expect(first.listenerCount('parent')).toBe(0);
    expect(second.listenerCount('parent')).toBe(1);
  });

  it('supports idempotent cancellation and clear', () => {
    const bus = new EventBus<TestEvents>();
    const handler = vi.fn();
    const unsubscribe = bus.subscribe('parent', handler);

    unsubscribe();
    unsubscribe();
    bus.publish('parent', { value: 1 });
    expect(handler).not.toHaveBeenCalled();

    bus.subscribe('parent', handler);
    bus.clear();
    expect(bus.listenerCount('parent')).toBe(0);
  });

  it('uses a publication snapshot when subscriptions change during dispatch', () => {
    const bus = new EventBus<TestEvents>();
    const received: string[] = [];
    let unsubscribeSecond = () => undefined;

    bus.subscribe('parent', () => {
      received.push('first');
      unsubscribeSecond();
      bus.subscribe('parent', () => received.push('third'));
    });
    unsubscribeSecond = bus.subscribe('parent', () => received.push('second'));

    bus.publish('parent', { value: 1 });
    expect(received).toEqual(['first', 'second']);
    bus.publish('parent', { value: 2 });
    expect(received).toEqual(['first', 'second', 'first', 'third']);
  });

  it('supports nested publications', () => {
    const bus = new EventBus<TestEvents>();
    const received: string[] = [];

    bus.subscribe('parent', ({ value }) => {
      received.push(`parent:${value}`);
      bus.publish('child', { value: value + 1 });
    });
    bus.subscribe('child', ({ value }) => received.push(`child:${value}`));

    bus.publish('parent', { value: 3 });

    expect(received).toEqual(['parent:3', 'child:4']);
  });

  it('continues dispatch and throws an aggregate error by default', () => {
    const bus = new EventBus<TestEvents>();
    const second = vi.fn();

    bus.subscribe('parent', () => {
      throw new Error('subscriber failed');
    });
    bus.subscribe('parent', second);

    expect(() => bus.publish('parent', { value: 1 })).toThrow(EventDispatchError);
    expect(second).toHaveBeenCalledOnce();
  });

  it('uses an explicit error policy when provided', () => {
    const onError = vi.fn();
    const bus = new EventBus<TestEvents>({ onError });

    bus.subscribe('parent', () => {
      throw new Error('subscriber failed');
    });

    expect(() => bus.publish('parent', { value: 1 })).not.toThrow();
    expect(onError).toHaveBeenCalledOnce();
    expect(onError.mock.calls[0][0]).toBeInstanceOf(EventDispatchError);
  });
});

export type EventKey = string | number | symbol;

export type EventHandler<Payload> = (payload: Payload) => void;

export type EventErrorContext<Key extends EventKey, Payload> = {
  readonly event: Key;
  readonly payload: Payload;
};

export type EventErrorHandler<Key extends EventKey, Payload> = (
  error: EventDispatchError<Key>,
  context: EventErrorContext<Key, Payload>,
) => void;

export class EventDispatchError<Key extends EventKey> extends Error {
  readonly event: Key;
  readonly causes: readonly unknown[];

  constructor(event: Key, causes: readonly unknown[]) {
    super(`One or more subscribers failed while handling event "${String(event)}".`);
    this.name = 'EventDispatchError';
    this.event = event;
    this.causes = causes;
  }
}

export type EventBusOptions<Events extends object> = {
  readonly onError?: EventErrorHandler<keyof Events, unknown>;
};

export class EventBus<Events extends object> {
  private readonly subscribers = new Map<keyof Events, Set<EventHandler<unknown>>>();
  private readonly onError?: EventErrorHandler<keyof Events, unknown>;

  constructor(options: EventBusOptions<Events> = {}) {
    this.onError = options.onError;
  }

  subscribe<Key extends keyof Events>(event: Key, handler: EventHandler<Events[Key]>): () => void {
    const handlers = this.subscribers.get(event) ?? new Set<EventHandler<unknown>>();
    handlers.add(handler as EventHandler<unknown>);
    this.subscribers.set(event, handlers);

    let active = true;
    return () => {
      if (!active) {
        return;
      }

      active = false;
      handlers.delete(handler as EventHandler<unknown>);
      if (handlers.size === 0) {
        this.subscribers.delete(event);
      }
    };
  }

  publish<Key extends keyof Events>(event: Key, payload: Events[Key]): void {
    const handlers = this.subscribers.get(event);
    if (!handlers) {
      return;
    }

    const errors: unknown[] = [];
    const snapshot = [...handlers];

    for (const handler of snapshot) {
      try {
        handler(payload);
      } catch (error) {
        errors.push(error);
      }
    }

    if (errors.length === 0) {
      return;
    }

    const dispatchError = new EventDispatchError(event, errors);
    if (this.onError) {
      this.onError(dispatchError, { event, payload });
      return;
    }

    throw dispatchError;
  }

  listenerCount<Key extends keyof Events>(event: Key): number {
    return this.subscribers.get(event)?.size ?? 0;
  }

  clear(): void {
    this.subscribers.clear();
  }
}

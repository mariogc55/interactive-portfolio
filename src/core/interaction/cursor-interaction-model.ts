import type { EventBus } from '../events/event-bus';
import { toCursorCoordinates } from './cursor-types';
import type {
  CursorInteractionEventMap,
  CursorInteractionState,
  CursorSample,
  PointerDeviceType,
} from './cursor-types';

const zeroVector = { x: 0, y: 0 } as const;

export type CursorInteractionModelOptions<Events extends CursorInteractionEventMap> = {
  readonly eventBus?: EventBus<Events>;
};

export class CursorInteractionModel<Events extends CursorInteractionEventMap> {
  private readonly eventBus?: EventBus<Events>;
  private state: CursorInteractionState = createInitialState();
  private previousSample?: CursorSample;

  constructor(options: CursorInteractionModelOptions<Events> = {}) {
    this.eventBus = options.eventBus;
  }

  get currentState(): CursorInteractionState {
    return this.state;
  }

  enter(sample: CursorSample): CursorInteractionState {
    this.previousSample = sample;
    this.state = {
      ...createInitialState(),
      availability: 'available',
      inside: true,
      coordinates: toCoordinates(sample),
      timestamp: sample.timestamp,
      buttons: sample.buttons ?? 0,
      pointerType: sample.pointerType ?? 'unknown',
      pointerId: sample.pointerId,
      contact: 'none',
    };
    this.publish('cursor.enter', this.state);
    return this.state;
  }

  move(sample: CursorSample): CursorInteractionState {
    const coordinates = toCoordinates(sample);
    const previous = this.previousSample;
    const elapsedSeconds = previous
      ? Math.max((sample.timestamp - previous.timestamp) / 1000, 1 / 240)
      : 0;
    const deltaX = previous ? sample.clientX - previous.clientX : 0;
    const deltaY = previous ? sample.clientY - previous.clientY : 0;
    const velocity = elapsedSeconds
      ? { x: deltaX / elapsedSeconds, y: deltaY / elapsedSeconds }
      : zeroVector;
    const speed = Math.hypot(velocity.x, velocity.y);
    const direction = speed ? { x: velocity.x / speed, y: velocity.y / speed } : zeroVector;

    this.state = {
      ...this.state,
      availability: 'available',
      activity: speed ? 'moving' : 'idle',
      inside: true,
      coordinates,
      velocity,
      direction,
      speed,
      buttons: sample.buttons ?? 0,
      pointerType: sample.pointerType ?? this.state.pointerType,
      pointerId: sample.pointerId ?? this.state.pointerId,
      timestamp: sample.timestamp,
    };
    this.previousSample = sample;
    this.publish('cursor.move', this.state);
    return this.state;
  }

  click(sample: CursorSample): CursorInteractionState {
    this.move(sample);
    this.state = { ...this.state, contact: 'active' };
    this.publish('cursor.click', this.state);
    return this.state;
  }

  release(pointerType: PointerDeviceType, timestamp: number): CursorInteractionState {
    if (pointerType === 'touch') {
      return this.reset(timestamp);
    }
    this.state = { ...this.state, activity: 'idle', contact: 'none', timestamp };
    this.publish('cursor.contact-ended', this.state);
    return this.state;
  }

  leave(timestamp: number): CursorInteractionState {
    const state = this.resetState(timestamp);
    this.publish('cursor.leave', state);
    return state;
  }

  cancel(timestamp: number): CursorInteractionState {
    const state = this.resetState(timestamp);
    this.publish('cursor.cancel', state);
    return state;
  }

  reset(timestamp = Date.now()): CursorInteractionState {
    const state = this.resetState(timestamp);
    this.publish('cursor.reset', state);
    return state;
  }

  private resetState(timestamp: number): CursorInteractionState {
    this.previousSample = undefined;
    this.state = { ...createInitialState(), timestamp };
    return this.state;
  }

  private publish<Key extends keyof CursorInteractionEventMap>(
    event: Key,
    payload: CursorInteractionEventMap[Key],
  ): void {
    this.eventBus?.publish(event, payload);
  }
}

function createInitialState(): CursorInteractionState {
  return {
    availability: 'unavailable',
    activity: 'idle',
    inside: false,
    velocity: zeroVector,
    direction: zeroVector,
    speed: 0,
    buttons: 0,
    pointerType: 'unknown',
    contact: 'none',
  };
}

function toCoordinates(sample: CursorSample) {
  return toCursorCoordinates(sample.clientX, sample.clientY, sample.bounds);
}

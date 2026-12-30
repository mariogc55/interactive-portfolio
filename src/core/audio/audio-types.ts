import type { EventBus } from '../events/event-bus';

export type AudioResourceId = string;
export type AudioCategory = 'music' | 'effect';

export type AudioResource = {
  readonly id: AudioResourceId;
  readonly category: AudioCategory;
  readonly data: ArrayBuffer;
};

export type AudioPlayOptions = {
  readonly loop?: boolean;
  readonly volume?: number;
};

export type AudioAdapterPlayback = {
  readonly finished: Promise<void>;
  stop(): void;
  pause(): void;
  resume(): void;
  setVolume(volume: number): void;
  destroy(): void;
};

export type AudioAdapter = {
  readonly supported: boolean;
  unlock(): Promise<void>;
  register(resource: AudioResource): Promise<void>;
  play(resource: AudioResource, options: AudioPlayOptions): Promise<AudioAdapterPlayback>;
  dispose(): void;
};

export type AudioEventMap = {
  'audio.unlocked': { readonly supported: boolean };
  'audio.played': { readonly resourceId: AudioResourceId; readonly category: AudioCategory };
  'audio.stopped': {
    readonly resourceId: AudioResourceId;
    readonly reason: 'manual' | 'ended' | 'destroyed';
  };
  'audio.error': { readonly resourceId?: AudioResourceId; readonly error: unknown };
  'audio.state-changed': AudioManagerSnapshot;
};

export type AudioManagerOptions<Events extends object = AudioEventMap> = {
  readonly adapter: AudioAdapter;
  readonly maxConcurrentEffects?: number;
  readonly eventBus?: EventBus<Events>;
};

export type AudioManagerSnapshot = {
  readonly supported: boolean;
  readonly unlocked: boolean;
  readonly muted: boolean;
  readonly masterVolume: number;
  readonly musicVolume: number;
  readonly effectsVolume: number;
  readonly activeCount: number;
  readonly pausedByVisibility: boolean;
  readonly destroyed: boolean;
};

export type AudioPlaybackHandle = {
  readonly resourceId: AudioResourceId;
  readonly category: AudioCategory;
  readonly finished: Promise<void>;
  stop(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
};

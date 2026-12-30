import type {
  AudioAdapter,
  AudioAdapterPlayback,
  AudioCategory,
  AudioEventMap,
  AudioManagerOptions,
  AudioManagerSnapshot,
  AudioPlaybackHandle,
  AudioPlayOptions,
  AudioResource,
  AudioResourceId,
} from './audio-types';

type ActivePlayback = {
  readonly resource: AudioResource;
  readonly adapterPlayback: AudioAdapterPlayback;
  readonly handle: AudioPlaybackHandle;
  readonly localVolume: number;
};

const DEFAULT_MAX_CONCURRENT_EFFECTS = 8;

export class AudioManager<Events extends object = AudioEventMap> {
  private readonly adapter: AudioAdapter;
  private readonly maxConcurrentEffects: number;
  private readonly eventBus?: AudioManagerOptions<Events>['eventBus'];
  private readonly resources = new Map<AudioResourceId, AudioResource>();
  private readonly active = new Map<AudioResourceId, ActivePlayback[]>();
  private unlocked = false;
  private muted = false;
  private masterVolume = 1;
  private musicVolume = 1;
  private effectsVolume = 1;
  private currentMusic?: AudioPlaybackHandle;
  private pausedByVisibility = false;
  private destroyed = false;

  constructor(options: AudioManagerOptions<Events>) {
    if (!options.adapter) throw new Error('AudioManager requires an adapter.');
    const maxConcurrentEffects = options.maxConcurrentEffects ?? DEFAULT_MAX_CONCURRENT_EFFECTS;
    if (!Number.isInteger(maxConcurrentEffects) || maxConcurrentEffects < 1)
      throw new Error('maxConcurrentEffects must be a positive integer.');
    this.adapter = options.adapter;
    this.maxConcurrentEffects = maxConcurrentEffects;
    this.eventBus = options.eventBus;
  }

  get snapshot(): AudioManagerSnapshot {
    return {
      supported: this.adapter.supported,
      unlocked: this.unlocked,
      muted: this.muted,
      masterVolume: this.masterVolume,
      musicVolume: this.musicVolume,
      effectsVolume: this.effectsVolume,
      activeCount: this.activeCount,
      pausedByVisibility: this.pausedByVisibility,
      destroyed: this.destroyed,
    };
  }

  async unlock(): Promise<void> {
    this.assertAlive();
    if (!this.adapter.supported) throw new Error('Audio is not supported by this adapter.');
    try {
      await this.adapter.unlock();
      this.unlocked = true;
      this.publish('audio.unlocked', { supported: true });
      this.publishState();
    } catch (error) {
      this.publish('audio.error', { error });
      throw error;
    }
  }

  async register(resource: AudioResource): Promise<void> {
    this.assertAlive();
    validateResource(resource);
    try {
      await this.adapter.register(resource);
      this.resources.set(resource.id, resource);
    } catch (error) {
      this.publish('audio.error', { resourceId: resource.id, error });
      throw error;
    }
  }

  async play(
    resourceId: AudioResourceId,
    options: AudioPlayOptions = {},
  ): Promise<AudioPlaybackHandle> {
    this.assertAlive();
    if (!this.unlocked) throw new Error('Audio must be unlocked by an explicit user interaction.');
    const resource = this.resources.get(resourceId);
    if (!resource) throw new Error(`Audio resource "${resourceId}" is not registered.`);
    validateVolume(options.volume ?? 1, 'play volume');
    if (resource.category === 'music' && this.currentMusic && this.activeCountFor(resourceId) > 0)
      return this.currentMusic;
    if (resource.category === 'effect') this.enforceEffectLimit();

    try {
      const adapterPlayback = await this.adapter.play(resource, {
        loop: options.loop ?? resource.category === 'music',
        volume: this.effectiveVolume(resource.category, options.volume ?? 1),
      });
      const handle: AudioPlaybackHandle = {
        resourceId,
        category: resource.category,
        finished: adapterPlayback.finished,
        stop: () => adapterPlayback.stop(),
        pause: () => adapterPlayback.pause(),
        resume: () => adapterPlayback.resume(),
        destroy: () => adapterPlayback.destroy(),
      };
      const active: ActivePlayback = {
        resource,
        adapterPlayback,
        handle,
        localVolume: options.volume ?? 1,
      };
      const list = this.active.get(resourceId) ?? [];
      list.push(active);
      this.active.set(resourceId, list);
      if (resource.category === 'music') this.currentMusic = handle;
      void adapterPlayback.finished.then(
        () => this.removePlayback(active, 'ended'),
        () => this.removePlayback(active, 'ended'),
      );
      this.publish('audio.played', { resourceId, category: resource.category });
      this.publishState();
      return handle;
    } catch (error) {
      this.publish('audio.error', { resourceId, error });
      throw error;
    }
  }

  setMasterVolume(volume: number): void {
    this.setVolume('master', volume);
  }
  setMusicVolume(volume: number): void {
    this.setVolume('music', volume);
  }
  setEffectsVolume(volume: number): void {
    this.setVolume('effects', volume);
  }

  setMuted(muted: boolean): void {
    this.assertAlive();
    this.muted = muted;
    this.refreshVolumes();
    this.publishState();
  }

  pauseAll(): void {
    this.assertAlive();
    for (const playback of this.allActive()) playback.adapterPlayback.pause();
  }

  resumeAll(): void {
    this.assertAlive();
    for (const playback of this.allActive()) playback.adapterPlayback.resume();
  }

  stop(resourceId?: AudioResourceId): void {
    this.assertAlive();
    const playbacks = resourceId ? (this.active.get(resourceId) ?? []) : this.allActive();
    for (const playback of [...playbacks]) {
      playback.adapterPlayback.stop();
      this.removePlayback(playback, 'manual');
    }
    this.publishState();
  }

  handleVisibility(visible: boolean): void {
    this.assertAlive();
    if (!visible) {
      this.pausedByVisibility = true;
      this.pauseAll();
    } else if (this.pausedByVisibility) {
      this.pausedByVisibility = false;
      this.resumeAll();
    }
    this.publishState();
  }

  destroy(): void {
    if (this.destroyed) return;
    for (const playback of this.allActive()) {
      playback.adapterPlayback.destroy();
      this.publish('audio.stopped', { resourceId: playback.resource.id, reason: 'destroyed' });
    }
    this.active.clear();
    this.resources.clear();
    this.currentMusic = undefined;
    this.adapter.dispose();
    this.destroyed = true;
    this.publishState();
  }

  private setVolume(kind: 'master' | 'music' | 'effects', volume: number): void {
    this.assertAlive();
    validateVolume(volume, `${kind} volume`);
    if (kind === 'master') this.masterVolume = volume;
    if (kind === 'music') this.musicVolume = volume;
    if (kind === 'effects') this.effectsVolume = volume;
    this.refreshVolumes();
    this.publishState();
  }

  private refreshVolumes(): void {
    for (const playback of this.allActive())
      playback.adapterPlayback.setVolume(
        this.effectiveVolume(playback.resource.category, playback.localVolume),
      );
  }

  private effectiveVolume(category: AudioCategory, localVolume: number): number {
    if (this.muted) return 0;
    return (
      localVolume *
      this.masterVolume *
      (category === 'music' ? this.musicVolume : this.effectsVolume)
    );
  }

  private enforceEffectLimit(): void {
    const effects = this.allActive().filter(({ resource }) => resource.category === 'effect');
    while (effects.length >= this.maxConcurrentEffects) {
      const oldest = effects.shift();
      if (!oldest) return;
      oldest.adapterPlayback.stop();
      this.removePlayback(oldest, 'manual');
    }
  }

  private removePlayback(playback: ActivePlayback, reason: 'manual' | 'ended'): void {
    const list = this.active.get(playback.resource.id);
    if (!list) return;
    const next = list.filter((candidate) => candidate !== playback);
    if (next.length) this.active.set(playback.resource.id, next);
    else this.active.delete(playback.resource.id);
    if (this.currentMusic === playback.handle) this.currentMusic = undefined;
    this.publish('audio.stopped', { resourceId: playback.resource.id, reason });
  }

  private allActive(): ActivePlayback[] {
    return [...this.active.values()].flat();
  }

  private get activeCount(): number {
    return this.allActive().length;
  }
  private activeCountFor(resourceId: AudioResourceId): number {
    return this.active.get(resourceId)?.length ?? 0;
  }
  private publish<Key extends keyof AudioEventMap>(event: Key, payload: AudioEventMap[Key]): void {
    this.eventBus?.publish(
      event as unknown as keyof Events,
      payload as unknown as Events[keyof Events],
    );
  }
  private publishState(): void {
    this.publish('audio.state-changed', this.snapshot);
  }
  private assertAlive(): void {
    if (this.destroyed) throw new Error('Audio manager has been destroyed.');
  }
}

function validateResource(resource: AudioResource): void {
  if (!resource.id.trim() || !resource.data || resource.data.byteLength === 0)
    throw new Error('Audio resources require a non-empty id and data.');
}
function validateVolume(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0 || value > 1)
    throw new Error(`${name} must be between 0 and 1.`);
}

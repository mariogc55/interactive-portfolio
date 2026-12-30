import { describe, expect, it } from 'vitest';
import { AudioManager } from '../../src/core/audio/audio-manager';
import type {
  AudioAdapter,
  AudioAdapterPlayback,
  AudioResource,
} from '../../src/core/audio/audio-types';

class ActivePlayback implements AudioAdapterPlayback {
  readonly finished = new Promise<void>(() => undefined);
  stop(): void {}
  pause(): void {}
  resume(): void {}
  setVolume(): void {}
  destroy(): void {}
}

class BenchmarkAudioAdapter implements AudioAdapter {
  readonly supported = true;
  async unlock(): Promise<void> {}
  async register(): Promise<void> {}
  async play(): Promise<AudioAdapterPlayback> {
    return new ActivePlayback();
  }
  dispose(): void {}
}

const resource: AudioResource = {
  id: 'benchmark-effect',
  category: 'effect',
  data: new Uint8Array([1]).buffer,
};

describe('Audio system performance fixture', () => {
  it('keeps an active audio manager bounded for at least 60 seconds', async () => {
    const manager = new AudioManager({
      adapter: new BenchmarkAudioAdapter(),
      maxConcurrentEffects: 4,
    });
    await manager.unlock();
    await manager.register(resource);
    await manager.play(resource.id, { loop: true });
    const startedAt = performance.now();
    let callbacks = 0;
    let volumeUpdates = 0;
    while (performance.now() - startedAt < 60_000) {
      manager.setEffectsVolume((callbacks % 100) / 100);
      callbacks += 1;
      volumeUpdates += 1;
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    const wallTimeMs = performance.now() - startedAt;
    const snapshot = manager.snapshot;
    console.info(
      'AUDIO_PERFORMANCE',
      JSON.stringify({
        wallTimeMs,
        callbacks,
        volumeUpdates,
        activeInstances: snapshot.activeCount,
      }),
    );
    expect(wallTimeMs).toBeGreaterThanOrEqual(60_000);
    expect(callbacks).toBeGreaterThan(0);
    expect(volumeUpdates).toBe(callbacks);
    expect(snapshot.activeCount).toBe(1);
    manager.destroy();
  }, 75_000);
});

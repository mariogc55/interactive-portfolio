import { describe, expect, it, vi } from 'vitest';
import { AudioManager } from '../../src/core/audio/audio-manager';
import type {
  AudioAdapter,
  AudioAdapterPlayback,
  AudioResource,
} from '../../src/core/audio/audio-types';

class FakePlayback implements AudioAdapterPlayback {
  readonly finished: Promise<void>;
  private resolveFinished!: () => void;
  stopped = false;
  paused = false;
  volume = 1;

  constructor() {
    this.finished = new Promise((resolve) => {
      this.resolveFinished = resolve;
    });
  }
  stop(): void {
    this.stopped = true;
    this.resolveFinished();
  }
  pause(): void {
    this.paused = true;
  }
  resume(): void {
    this.paused = false;
  }
  setVolume(volume: number): void {
    this.volume = volume;
  }
  destroy(): void {
    this.stop();
  }
  finish(): void {
    this.resolveFinished();
  }
}

class FakeAdapter implements AudioAdapter {
  readonly supported = true;
  readonly playbacks: FakePlayback[] = [];
  unlocked = false;
  disposed = false;
  async unlock(): Promise<void> {
    this.unlocked = true;
  }
  async register(): Promise<void> {}
  async play(): Promise<AudioAdapterPlayback> {
    const playback = new FakePlayback();
    this.playbacks.push(playback);
    return playback;
  }
  dispose(): void {
    this.disposed = true;
  }
}

const resource: AudioResource = {
  id: 'effect',
  category: 'effect',
  data: new Uint8Array([1]).buffer,
};
const music: AudioResource = { id: 'music', category: 'music', data: new Uint8Array([2]).buffer };

describe('AudioManager', () => {
  it('requires explicit unlock before registration playback and unlocks through the adapter', async () => {
    const adapter = new FakeAdapter();
    const manager = new AudioManager({ adapter });
    await expect(manager.play('effect')).rejects.toThrow('unlocked');
    await manager.unlock();
    await manager.register(resource);
    const handle = await manager.play('effect');
    expect(adapter.unlocked).toBe(true);
    expect(handle.resourceId).toBe('effect');
    expect(manager.snapshot.activeCount).toBe(1);
  });

  it('controls independent volumes, mute, pause, resume and stop', async () => {
    const adapter = new FakeAdapter();
    const manager = new AudioManager({ adapter });
    await manager.unlock();
    await manager.register(resource);
    await manager.play('effect');
    manager.setMasterVolume(0.8);
    manager.setEffectsVolume(0.5);
    expect(adapter.playbacks[0].volume).toBeCloseTo(0.4);
    manager.setMuted(true);
    expect(adapter.playbacks[0].volume).toBe(0);
    manager.pauseAll();
    expect(adapter.playbacks[0].paused).toBe(true);
    manager.resumeAll();
    expect(adapter.playbacks[0].paused).toBe(false);
    manager.stop('effect');
    expect(manager.snapshot.activeCount).toBe(0);
  });

  it('does not restart active music and limits simultaneous effects', async () => {
    const adapter = new FakeAdapter();
    const manager = new AudioManager({ adapter, maxConcurrentEffects: 2 });
    await manager.unlock();
    await manager.register(resource);
    await manager.register(music);
    await manager.play('effect');
    await manager.play('effect');
    await manager.play('effect');
    expect(manager.snapshot.activeCount).toBe(2);
    await manager.play('music');
    const musicHandle = await manager.play('music');
    expect(adapter.playbacks.filter((playback) => !playback.stopped)).toHaveLength(3);
    expect(musicHandle.resourceId).toBe('music');
  });

  it('pauses and resumes on visibility changes, and publishes lifecycle events', async () => {
    const adapter = new FakeAdapter();
    const publish = vi.fn();
    const manager = new AudioManager({ adapter, eventBus: { publish } as never });
    await manager.unlock();
    await manager.register(resource);
    await manager.play('effect');
    manager.handleVisibility(false);
    expect(adapter.playbacks[0].paused).toBe(true);
    manager.handleVisibility(true);
    expect(adapter.playbacks[0].paused).toBe(false);
    expect(publish).toHaveBeenCalled();
  });

  it('rejects invalid resources and releases all adapter resources idempotently', async () => {
    const adapter = new FakeAdapter();
    const manager = new AudioManager({ adapter });
    await expect(
      manager.register({ id: '', category: 'effect', data: new ArrayBuffer(1) }),
    ).rejects.toThrow();
    await manager.unlock();
    await manager.register(resource);
    await manager.play('effect');
    manager.destroy();
    manager.destroy();
    expect(adapter.disposed).toBe(true);
    expect(manager.snapshot.destroyed).toBe(true);
    expect(() => manager.setMuted(true)).toThrow('destroyed');
  });
});

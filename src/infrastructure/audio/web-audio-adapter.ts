/* c8 ignore file -- exercised by the real Chromium Web Audio fixture. */
import type {
  AudioAdapter,
  AudioAdapterPlayback,
  AudioPlayOptions,
  AudioResource,
} from '../../core/audio/audio-types';

type AudioContextConstructor = new () => AudioContext;

export class WebAudioAdapter implements AudioAdapter {
  readonly supported: boolean;
  private readonly buffers = new Map<string, AudioBuffer>();
  private context?: AudioContext;

  constructor() {
    this.supported = typeof globalThis.AudioContext === 'function';
  }

  get contextState(): AudioContextState | 'unavailable' {
    return this.context?.state ?? (this.supported ? 'suspended' : 'unavailable');
  }

  async unlock(): Promise<void> {
    if (!this.supported) throw new Error('Web Audio API is not supported.');
    const Context = globalThis.AudioContext as unknown as AudioContextConstructor;
    this.context ??= new Context();
    if (this.context.state !== 'running') await this.context.resume();
  }

  async register(resource: AudioResource): Promise<void> {
    if (!this.context)
      throw new Error('Audio adapter must be unlocked before registering resources.');
    const copy = resource.data.slice(0);
    const buffer = await this.context.decodeAudioData(copy);
    this.buffers.set(resource.id, buffer);
  }

  async play(resource: AudioResource, options: AudioPlayOptions): Promise<AudioAdapterPlayback> {
    if (!this.context || this.context.state !== 'running')
      throw new Error('Audio adapter is not unlocked.');
    const buffer = this.buffers.get(resource.id);
    if (!buffer) throw new Error(`Audio resource "${resource.id}" is not decoded.`);
    const playback = new WebAudioPlayback(
      this.context,
      buffer,
      options.loop ?? false,
      options.volume ?? 1,
    );
    playback.start();
    return playback;
  }

  dispose(): void {
    this.buffers.clear();
    const context = this.context;
    this.context = undefined;
    if (context && context.state !== 'closed') void context.close();
  }
}

class WebAudioPlayback implements AudioAdapterPlayback {
  readonly finished: Promise<void>;
  private readonly resolveFinished: () => void;
  private readonly context: AudioContext;
  private readonly buffer: AudioBuffer;
  private readonly gain: GainNode;
  private readonly loop: boolean;
  private source?: AudioBufferSourceNode;
  private offset = 0;
  private startedAt = 0;
  private state: 'playing' | 'paused' | 'stopped' = 'stopped';

  constructor(context: AudioContext, buffer: AudioBuffer, loop: boolean, volume: number) {
    this.context = context;
    this.buffer = buffer;
    this.loop = loop;
    this.gain = context.createGain();
    this.gain.gain.value = volume;
    this.gain.connect(context.destination);
    let resolveFinished!: () => void;
    this.finished = new Promise<void>((resolve) => {
      resolveFinished = resolve;
    });
    this.resolveFinished = resolveFinished;
  }

  start(): void {
    this.startSource(this.offset);
  }

  stop(): void {
    if (this.state === 'stopped') return;
    this.state = 'stopped';
    this.source?.stop();
    this.source = undefined;
    this.resolveFinished();
  }

  pause(): void {
    if (this.state !== 'playing') return;
    this.offset = this.loop
      ? (this.offset + this.context.currentTime - this.startedAt) % this.buffer.duration
      : Math.min(this.offset + this.context.currentTime - this.startedAt, this.buffer.duration);
    this.state = 'paused';
    this.source?.stop();
    this.source = undefined;
  }

  resume(): void {
    if (this.state !== 'paused') return;
    this.startSource(this.offset);
  }

  setVolume(volume: number): void {
    this.gain.gain.value = volume;
  }

  destroy(): void {
    this.stop();
    this.gain.disconnect();
  }

  private startSource(offset: number): void {
    const source = this.context.createBufferSource();
    source.buffer = this.buffer;
    source.loop = this.loop;
    source.connect(this.gain);
    source.onended = () => {
      if (!this.loop && this.state === 'playing') {
        this.state = 'stopped';
        this.source = undefined;
        this.resolveFinished();
      }
    };
    this.source = source;
    this.startedAt = this.context.currentTime;
    this.state = 'playing';
    source.start(0, Math.min(offset, Math.max(this.buffer.duration - 0.001, 0)));
  }
}

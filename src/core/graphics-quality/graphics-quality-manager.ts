import type { EventBus } from '../events/event-bus';
import { DEFAULT_GRAPHICS_QUALITY_PROFILES } from './graphics-quality-types';
import type {
  GraphicsQualityEventMap,
  GraphicsQualityProfile,
  GraphicsQualityProfileId,
  GraphicsQualityState,
} from './graphics-quality-types';

export type GraphicsQualityManagerOptions<Events extends GraphicsQualityEventMap> = {
  readonly eventBus?: EventBus<Events>;
  readonly profiles?: readonly GraphicsQualityProfile[];
  readonly initialProfile?: GraphicsQualityProfileId;
  readonly dpr?: number;
  readonly now?: () => number;
  readonly minimumSamples?: number;
  readonly degradeFrameMs?: number;
  readonly recoverFrameMs?: number;
  readonly cooldownMs?: number;
};

export class GraphicsQualityManager<Events extends GraphicsQualityEventMap> {
  private readonly eventBus?: EventBus<Events>;
  private readonly profiles: readonly GraphicsQualityProfile[];
  private readonly now: () => number;
  private readonly minimumSamples: number;
  private readonly degradeFrameMs: number;
  private readonly recoverFrameMs: number;
  private readonly cooldownMs: number;
  private readonly dpr: number;
  private state: GraphicsQualityState;
  private samples: number[] = [];
  private lastChangeAt = Number.NEGATIVE_INFINITY;
  private sceneAvailable = false;
  private pageVisible = true;

  constructor(options: GraphicsQualityManagerOptions<Events> = {}) {
    this.eventBus = options.eventBus;
    this.profiles = validateProfiles(options.profiles ?? DEFAULT_GRAPHICS_QUALITY_PROFILES);
    this.now = options.now ?? Date.now;
    this.minimumSamples = options.minimumSamples ?? 30;
    this.degradeFrameMs = options.degradeFrameMs ?? 34;
    this.recoverFrameMs = options.recoverFrameMs ?? 20;
    this.cooldownMs = options.cooldownMs ?? 3000;
    this.dpr = clampDpr(options.dpr ?? getDevicePixelRatio());
    const initialId = options.initialProfile ?? selectInitialProfile();
    const initial = this.getProfile(initialId);
    this.state = {
      profile: initial,
      dpr: this.dpr,
      sampleCount: 0,
      sceneAvailable: false,
      pageVisible: true,
    };
  }

  get currentState(): GraphicsQualityState {
    return this.state;
  }

  get currentProfile(): GraphicsQualityProfile {
    return this.state.profile;
  }

  setSceneAvailable(available: boolean): void {
    this.sceneAvailable = available;
    this.publishState();
  }

  setPageVisible(visible: boolean): void {
    this.pageVisible = visible;
    this.publishState();
  }

  setProfile(profileId: GraphicsQualityProfileId): void {
    const profile = this.getProfile(profileId);
    if (profile.id === this.state.profile.id) {
      return;
    }
    this.samples = [];
    this.lastChangeAt = this.now();
    this.state = { ...this.state, profile, sampleCount: 0 };
    this.publishState();
  }

  recordFrame(frameMs: number): void {
    if (!this.sceneAvailable || !this.pageVisible || !Number.isFinite(frameMs) || frameMs <= 0) {
      return;
    }
    this.samples.push(frameMs);
    if (this.samples.length > this.minimumSamples) {
      this.samples.shift();
    }
    const averageFrameMs =
      this.samples.reduce((sum, sample) => sum + sample, 0) / this.samples.length;
    this.state = { ...this.state, averageFrameMs, sampleCount: this.samples.length };
    if (
      this.samples.length < this.minimumSamples ||
      this.now() - this.lastChangeAt < this.cooldownMs
    ) {
      this.publishState();
      return;
    }

    if (averageFrameMs >= this.degradeFrameMs) {
      this.changeRelative(-1);
    } else if (averageFrameMs <= this.recoverFrameMs) {
      this.changeRelative(1);
    } else {
      this.publishState();
    }
  }

  private changeRelative(direction: -1 | 1): void {
    const index = this.profiles.findIndex((profile) => profile.id === this.state.profile.id);
    const nextIndex = Math.max(0, Math.min(this.profiles.length - 1, index + direction));
    const nextProfile = this.profiles[nextIndex];
    if (!nextProfile || nextProfile.id === this.state.profile.id) {
      this.publishState();
      return;
    }
    this.lastChangeAt = this.now();
    this.samples = [];
    this.state = { ...this.state, profile: nextProfile, sampleCount: 0 };
    this.publishState();
  }

  private getProfile(profileId: GraphicsQualityProfileId): GraphicsQualityProfile {
    const profile = this.profiles.find((candidate) => candidate.id === profileId);
    if (!profile) {
      throw new Error(`Unknown graphics quality profile "${profileId}".`);
    }
    return profile;
  }

  private publishState(): void {
    this.state = {
      ...this.state,
      sceneAvailable: this.sceneAvailable,
      pageVisible: this.pageVisible,
    };
    this.eventBus?.publish('graphics-quality.changed', this.state);
  }
}

function validateProfiles(
  profiles: readonly GraphicsQualityProfile[],
): readonly GraphicsQualityProfile[] {
  if (
    profiles.length < 2 ||
    new Set(profiles.map((profile) => profile.id)).size !== profiles.length
  ) {
    throw new Error('Graphics quality requires at least two unique profiles.');
  }
  for (const profile of profiles) {
    if (!Number.isFinite(profile.maxResolution) || profile.maxResolution <= 0) {
      throw new Error('Graphics quality profile resolution must be positive and finite.');
    }
  }
  return profiles;
}

function getDevicePixelRatio(): number {
  return typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
}

function clampDpr(dpr: number): number {
  return Math.max(1, Math.min(dpr, 4));
}

function selectInitialProfile(): GraphicsQualityProfileId {
  if (typeof navigator === 'undefined') return 'high';
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency || 0;
  if ((memory !== undefined && memory <= 2) || (cores > 0 && cores <= 2)) return 'reduced';
  if ((memory !== undefined && memory <= 4) || (cores > 0 && cores <= 4)) return 'medium';
  return 'high';
}

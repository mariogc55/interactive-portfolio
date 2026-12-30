export type GraphicsQualityProfileId = 'high' | 'medium' | 'reduced';

export type GraphicsQualityProfile = {
  readonly id: GraphicsQualityProfileId;
  readonly maxResolution: number;
};

export type GraphicsQualityState = {
  readonly profile: GraphicsQualityProfile;
  readonly dpr: number;
  readonly averageFrameMs?: number;
  readonly sampleCount: number;
  readonly sceneAvailable: boolean;
  readonly pageVisible: boolean;
};

export type GraphicsQualityEventMap = {
  'graphics-quality.changed': GraphicsQualityState;
};

export const DEFAULT_GRAPHICS_QUALITY_PROFILES: readonly GraphicsQualityProfile[] = [
  { id: 'reduced', maxResolution: 1 },
  { id: 'medium', maxResolution: 1.5 },
  { id: 'high', maxResolution: 2 },
];

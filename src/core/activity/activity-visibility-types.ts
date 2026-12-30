export type ActivityStatus = 'active' | 'inactive';
export type PageVisibility = 'visible' | 'hidden';
export type BrowserFocus = 'focused' | 'blurred';
export type ActivitySource = 'pointer' | 'touch' | 'pen' | 'keyboard' | 'scroll';

export type ActivityVisibilityState = {
  readonly activity: ActivityStatus;
  readonly visibility: PageVisibility;
  readonly focus: BrowserFocus;
  readonly sceneAvailable: boolean;
  readonly manualPaused: boolean;
  readonly reducedMotion: boolean;
  readonly lastActivityAt?: number;
  readonly inactiveSince?: number;
  readonly destroyed: boolean;
  readonly decorativeAnimationAllowed: boolean;
};

export type ActivityEventMap = {
  'activity.state-changed': ActivityVisibilityState;
  'activity.detected': { readonly source: ActivitySource; readonly timestamp: number };
  'visibility.changed': { readonly visibility: PageVisibility; readonly timestamp: number };
  'focus.changed': { readonly focus: BrowserFocus; readonly timestamp: number };
};

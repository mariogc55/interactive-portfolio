import type { NavigationSectionId } from '../../content/navigation-model';
import type { ActivityEventMap } from '../activity/activity-visibility-types';
import type { GraphicsQualityEventMap } from '../graphics-quality/graphics-quality-types';
import type { CursorInteractionEventMap } from '../interaction/cursor-types';
import type { AudioEventMap } from '../audio/audio-types';

export type PortfolioEventMap = ActivityEventMap &
  AudioEventMap &
  GraphicsQualityEventMap &
  CursorInteractionEventMap & {
    'navigation.section-requested': {
      readonly sectionId: NavigationSectionId;
      readonly source: 'link' | 'programmatic';
    };
    'navigation.section-confirmed': {
      readonly sectionId: NavigationSectionId;
      readonly source: 'initial' | 'hashchange' | 'intersection';
    };
  };

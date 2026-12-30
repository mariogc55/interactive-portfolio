import type { NavigationSectionId } from '../../content/navigation-model';
import type { ActivityEventMap } from '../activity/activity-visibility-types';
import type { CursorInteractionEventMap } from '../interaction/cursor-types';

export type PortfolioEventMap = ActivityEventMap &
  CursorInteractionEventMap & {
    'navigation.section-requested': {
      readonly sectionId: NavigationSectionId;
      readonly source: 'link' | 'programmatic';
    };
    'navigation.section-confirmed': {
      readonly sectionId: NavigationSectionId;
      readonly source: 'initial' | 'hashchange' | 'intersection';
    };
    'animation.control-requested': {
      readonly action: 'pause' | 'resume';
    };
    'animation.control-state-changed': {
      readonly available: boolean;
      readonly paused: boolean;
    };
  };

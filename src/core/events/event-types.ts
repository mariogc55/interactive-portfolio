import type { NavigationSectionId } from '../../content/navigation-model';

export type PortfolioEventMap = {
  'navigation.section-requested': {
    readonly sectionId: NavigationSectionId;
    readonly source: 'link' | 'programmatic';
  };
  'navigation.section-confirmed': {
    readonly sectionId: NavigationSectionId;
    readonly source: 'initial' | 'hashchange';
  };
};

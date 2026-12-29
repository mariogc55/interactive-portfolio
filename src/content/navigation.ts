import type { NavigationSectionId } from './navigation-model';
import type { SiteContent } from './models';
import { getSiteContent } from './site';

import type { NavigationSection } from './navigation-model';

export type { NavigationSection, NavigationSectionId } from './navigation-model';

const navigationSections: readonly NavigationSection[] = [
  { id: 'home', label: 'Inicio', target: '#home', order: 1, available: true },
  { id: 'profile', label: 'Perfil', target: '#profile', order: 2, available: true },
  { id: 'skills', label: 'Habilidades', target: '#skills', order: 3, available: true },
  { id: 'projects', label: 'Proyectos', target: '#projects', order: 4, available: true },
  {
    id: 'education-experience',
    label: 'Formación y experiencia',
    target: '#education-experience',
    order: 5,
    available: false,
  },
  { id: 'contact', label: 'Contacto', target: '#contact', order: 6, available: false },
];

export function getNavigationSections(
  content: SiteContent = getSiteContent(),
): readonly NavigationSection[] {
  return navigationSections
    .filter((section) => hasContentForSection(section.id, content) && section.available)
    .sort((first, second) => first.order - second.order);
}

function hasContentForSection(sectionId: NavigationSectionId, content: SiteContent): boolean {
  switch (sectionId) {
    case 'home':
      return Boolean(content.title && content.description);
    case 'profile':
      return Boolean(content.profile.displayName || content.profile.summary);
    case 'skills':
      return content.skills.length > 0;
    case 'projects':
      return content.projects.length > 0;
    case 'education-experience':
      return content.education.length > 0 || content.experience.length > 0;
    case 'contact':
      return Boolean(
        content.contact.email ||
        content.contact.phone ||
        content.contact.location ||
        content.contact.availability,
      );
  }
}

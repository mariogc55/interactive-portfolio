import type { SiteContent } from './models';

export const siteContent: SiteContent = {
  id: 'site',
  title: 'Interactive Portfolio',
  description: 'Portafolio interactivo personal.',
  profile: {
    id: 'profile',
  },
  skills: [],
  projects: [],
  education: [],
  experience: [],
  contact: {
    id: 'contact',
  },
  externalLinks: [],
  media: [],
};

export function getSiteContent(): SiteContent {
  return siteContent;
}

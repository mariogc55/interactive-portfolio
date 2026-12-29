import { describe, expect, it } from 'vitest';
import type { ExternalLink } from '../../src/content/models';
import { isSafeExternalLink } from '../../src/content/models';
import { getSiteContent, siteContent } from '../../src/content/site';

describe('siteContent', () => {
  it('exposes the current title and description', () => {
    expect(siteContent.title).toBe('Interactive Portfolio');
    expect(siteContent.description).toBe('Portafolio interactivo personal.');
    expect(getSiteContent()).toBe(siteContent);
  });

  it('keeps unavailable content optional and collections empty', () => {
    expect(siteContent.profile.displayName).toBeUndefined();
    expect(siteContent.skills).toEqual([]);
    expect(siteContent.projects).toEqual([]);
    expect(siteContent.education).toEqual([]);
    expect(siteContent.experience).toEqual([]);
    expect(siteContent.contact.email).toBeUndefined();
    expect(siteContent.externalLinks).toEqual([]);
    expect(siteContent.media).toEqual([]);
    expect(new Set([siteContent.id, siteContent.profile.id, siteContent.contact.id]).size).toBe(3);
  });

  it('accepts only approved protocols for external links', () => {
    const websiteLink: ExternalLink = {
      id: 'website',
      label: 'Website',
      href: 'https://example.com',
      kind: 'website',
    };
    const emailLink: ExternalLink = {
      id: 'email',
      label: 'Email',
      href: 'mailto:hello@example.com',
      kind: 'email',
    };
    const unsafeLink: ExternalLink = {
      id: 'unsafe',
      label: 'Unsafe',
      href: 'javascript:alert(1)',
      kind: 'website',
    };
    const malformedLink: ExternalLink = {
      id: 'malformed',
      label: 'Malformed',
      href: 'https://[invalid',
      kind: 'website',
    };

    expect(isSafeExternalLink(websiteLink)).toBe(true);
    expect(isSafeExternalLink(emailLink)).toBe(true);
    expect(isSafeExternalLink(unsafeLink)).toBe(false);
    expect(isSafeExternalLink(malformedLink)).toBe(false);
  });
});

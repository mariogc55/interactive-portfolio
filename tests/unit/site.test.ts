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
    expect(siteContent.profile.displayName).toBe('Mario Guerrero');
    expect(siteContent.profile.interests).toEqual([
      'Desarrollo de software',
      'Inteligencia artificial',
      'Retrieval-Augmented Generation (RAG)',
    ]);
    expect(siteContent.education).toEqual([]);
    expect(siteContent.experience).toEqual([]);
    expect(siteContent.contact.email).toBeUndefined();
    expect(siteContent.media).toEqual([]);
    expect(new Set([siteContent.id, siteContent.profile.id, siteContent.contact.id]).size).toBe(3);
  });

  it('contains the verified projects and stable identifiers', () => {
    expect(siteContent.projects).toHaveLength(6);
    expect(siteContent.projects.map((project) => project.name)).toEqual([
      'Inventory Taker',
      'RAG modelo en español',
      'TeamTrack',
      'Arquitectura de red de una empresa',
      'RAG PDF Scanner Improved',
      'Rick and Morty API con Vue y Axios',
    ]);
    expect(new Set(siteContent.projects.map((project) => project.id)).size).toBe(
      siteContent.projects.length,
    );
    expect(siteContent.projects.every((project) => project.summary.trim())).toBe(true);
    expect(siteContent.projects[0].status).toBe('En desarrollo');
    expect(siteContent.projects[0].technologies).toEqual(
      expect.arrayContaining(['Kotlin', 'Jetpack Compose', 'Room']),
    );
  });

  it('classifies skills without presenting language usage as proficiency', () => {
    const skillNames = siteContent.skills.map((skill) => skill.name);

    expect(skillNames).toContain('Inteligencia artificial');
    expect(skillNames).toContain('Retrieval-Augmented Generation (RAG)');
    expect(skillNames).toContain('Python');
    expect(skillNames).toContain('Vue');
    expect(siteContent.skills.every((skill) => !skill.description?.includes('%'))).toBe(true);
    expect(new Set(siteContent.skills.map((skill) => skill.id)).size).toBe(
      siteContent.skills.length,
    );
    expect(siteContent.skills.every((skill) => skill.description?.trim())).toBe(true);
  });

  it('keeps professional links safe and the email pending', () => {
    expect(siteContent.externalLinks).toHaveLength(2);
    expect(siteContent.externalLinks.map((link) => link.label)).toEqual(['GitHub', 'LinkedIn']);
    expect(siteContent.externalLinks.every(isSafeExternalLink)).toBe(true);
    expect(siteContent.contact.email).toBeUndefined();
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

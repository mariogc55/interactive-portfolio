import { describe, expect, it } from 'vitest';
import { getNavigationSections } from '../../src/content/navigation';

describe('navigation sections', () => {
  it('exposes only available sections in stable order', () => {
    const sections = getNavigationSections();

    expect(sections.map((section) => section.id)).toEqual([
      'home',
      'profile',
      'skills',
      'projects',
    ]);
    expect(sections.map((section) => section.target)).toEqual([
      '#home',
      '#profile',
      '#skills',
      '#projects',
    ]);
    expect(new Set(sections.map((section) => section.id)).size).toBe(sections.length);
    expect(new Set(sections.map((section) => section.target)).size).toBe(sections.length);
  });
});

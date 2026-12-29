import { describe, expect, it } from 'vitest';
import { siteContent } from '../../src/content/site';

describe('siteContent', () => {
  it('exposes the current title and description', () => {
    expect(siteContent.title).toBe('Interactive Portfolio');
    expect(siteContent.description).toBe('Portafolio interactivo personal.');
  });
});

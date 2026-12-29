import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Navigation } from '../../src/components/navigation/Navigation';
import { getInitialSection } from '../../src/components/navigation/Navigation';
import { getNavigationSections } from '../../src/content/navigation';
import { siteContent } from '../../src/content/site';
import { EventBus } from '../../src/core/events/event-bus';
import type { PortfolioEventMap } from '../../src/core/events/event-types';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState({}, '', '/');
});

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

  it('does not expose sections without content, including disabled categories', () => {
    const emptyContent = {
      ...siteContent,
      title: '',
      description: '',
      profile: { id: 'profile' },
      skills: [],
      projects: [],
      education: [],
      experience: [],
      contact: { id: 'contact' },
    };

    expect(getNavigationSections(emptyContent)).toEqual([]);
  });

  it('keeps the profile available when only its summary is provided', () => {
    const summaryOnlyContent = {
      ...siteContent,
      profile: { id: 'profile', summary: 'Resumen autorizado' },
    };

    expect(getNavigationSections(summaryOnlyContent).map((section) => section.id)).toContain(
      'profile',
    );
  });

  it('uses home as the safe default without a browser window', () => {
    vi.stubGlobal('window', undefined);

    expect(getInitialSection()).toBe('home');
  });

  it('updates the active link after a hashchange event', () => {
    window.history.replaceState({}, '', '/');
    render(<Navigation />);

    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');

    act(() => {
      window.location.hash = '#skills';
      window.dispatchEvent(new Event('hashchange'));
    });

    expect(screen.getByRole('link', { name: 'Habilidades' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('publishes confirmed destinations after initial load and hash changes', () => {
    const eventBus = new EventBus<PortfolioEventMap>();
    const confirmed = vi.fn();
    eventBus.subscribe('navigation.section-confirmed', confirmed);

    render(<Navigation eventBus={eventBus} />);
    expect(confirmed).toHaveBeenCalledWith({ sectionId: 'home', source: 'initial' });

    act(() => {
      window.location.hash = '#projects';
      window.dispatchEvent(new Event('hashchange'));
    });

    expect(confirmed).toHaveBeenLastCalledWith({ sectionId: 'projects', source: 'hashchange' });
  });
});

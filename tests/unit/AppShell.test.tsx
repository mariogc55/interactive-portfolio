import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../../src/components/AppShell';
import { EventBus } from '../../src/core/events/event-bus';
import type { PortfolioEventMap } from '../../src/core/events/event-types';

describe('AppShell', () => {
  it('renders its content inside the main landmark', () => {
    render(
      <AppShell>
        <p>Contenido de prueba</p>
      </AppShell>,
    );

    expect(screen.getByRole('main')).toContainElement(screen.getByText('Contenido de prueba'));
  });

  it('keeps the renderer fallback only on Home', () => {
    const eventBus = new EventBus<PortfolioEventMap>();
    render(
      <AppShell eventBus={eventBus} graphicStatus="failed">
        <p>Contenido de prueba</p>
      </AppShell>,
    );

    const fallback = screen.getAllByTestId('geometric-fallback').at(-1);
    expect(fallback).toBeDefined();
    if (!fallback) return;
    expect(fallback.className).not.toContain('markerHidden');
    act(() => {
      eventBus.publish('navigation.section-confirmed', {
        sectionId: 'profile',
        source: 'hashchange',
      });
    });
    expect(fallback.className).toContain('markerHidden');
    act(() => {
      eventBus.publish('navigation.section-confirmed', {
        sectionId: 'home',
        source: 'initial',
      });
    });
    expect(fallback.className).not.toContain('markerHidden');
  });
});

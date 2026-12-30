import { StrictMode, useEffect } from 'react';
import { fireEvent, render, screen, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/events/event-bus';
import type { PortfolioEventMap } from '../../src/core/events/event-types';
import { Navigation } from '../../src/components/navigation/Navigation';

type LifecycleEvents = {
  ping: { readonly value: string };
};

function Subscriber({ bus, onPing }: { bus: EventBus<LifecycleEvents>; onPing: () => void }) {
  useEffect(() => bus.subscribe('ping', onPing), [bus, onPing]);
  return null;
}

describe('EventBus React lifecycle integration', () => {
  it('keeps one StrictMode subscription and cleans up on unmount', () => {
    const bus = new EventBus<LifecycleEvents>();
    const onPing = vi.fn();
    const view = render(
      <StrictMode>
        <Subscriber bus={bus} onPing={onPing} />
      </StrictMode>,
    );

    expect(bus.listenerCount('ping')).toBe(1);
    act(() => bus.publish('ping', { value: 'first' }));
    expect(onPing).toHaveBeenCalledOnce();

    act(() => view.unmount());
    expect(bus.listenerCount('ping')).toBe(0);
    act(() => bus.publish('ping', { value: 'after-unmount' }));
    expect(onPing).toHaveBeenCalledOnce();
  });

  it('publishes navigation notifications without replacing native links', () => {
    const bus = new EventBus<PortfolioEventMap>();
    const received = vi.fn();
    bus.subscribe('navigation.section-requested', received);

    const view = render(<Navigation eventBus={bus} />);
    fireEvent.click(screen.getByRole('link', { name: 'Proyectos' }));

    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '#projects');
    expect(received).toHaveBeenCalledWith({ sectionId: 'projects', source: 'link' });
    act(() => view.unmount());
  });
});

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { EventBus } from '../core/events/event-bus';
import type { PortfolioEventMap } from '../core/events/event-types';
import { getInitialSection, Navigation } from './navigation/Navigation';
import { ScrollAnimationController } from '../infrastructure/scroll/scroll-animation-controller';
import styles from './AppShell.module.css';

type AppShellProps = {
  children: ReactNode;
  graphicReady?: boolean;
  graphicStatus?: GraphicStatus;
  eventBus?: EventBus<PortfolioEventMap>;
  audioEnabled?: boolean;
  audioMuted?: boolean;
  onToggleAudio?: () => void;
};

export type GraphicStatus = 'initializing' | 'ready' | 'suspended' | 'failed';

export function AppShell({
  children,
  graphicReady = false,
  graphicStatus = graphicReady ? 'ready' : 'initializing',
  eventBus: providedEventBus,
  audioEnabled = false,
  audioMuted = false,
  onToggleAudio,
}: AppShellProps) {
  const localEventBus = useRef(new EventBus<PortfolioEventMap>()).current;
  const eventBus = providedEventBus ?? localEventBus;
  const mainRef = useRef<HTMLElement>(null);
  const [homeSectionActive, setHomeSectionActive] = useState(() => getInitialSection() === 'home');

  useEffect(() => () => eventBus.clear(), [eventBus]);
  useEffect(
    () =>
      eventBus.subscribe('navigation.section-confirmed', ({ sectionId }) => {
        setHomeSectionActive(sectionId === 'home');
      }),
    [eventBus],
  );
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const controller = new ScrollAnimationController({ container: main, eventBus });
    controller.start();
    return () => controller.destroy();
  }, [eventBus]);

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        Saltar al contenido principal
      </a>
      <Navigation
        audioEnabled={audioEnabled}
        audioMuted={audioMuted}
        eventBus={eventBus}
        onToggleAudio={onToggleAudio}
      />
      <div
        aria-hidden="true"
        className={`${styles.marker} ${graphicStatus !== 'failed' || !homeSectionActive || getInitialSection() !== 'home' ? styles.markerHidden : ''}`}
        data-testid="geometric-fallback"
      />
      <main className={styles.content} id="main-content" ref={mainRef}>
        {children}
      </main>
    </div>
  );
}

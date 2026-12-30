import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { EventBus } from '../core/events/event-bus';
import type { PortfolioEventMap } from '../core/events/event-types';
import { Navigation } from './navigation/Navigation';
import styles from './AppShell.module.css';

type AppShellProps = {
  children: ReactNode;
  graphicReady?: boolean;
  eventBus?: EventBus<PortfolioEventMap>;
  audioEnabled?: boolean;
  audioMuted?: boolean;
  onToggleAudio?: () => void;
};

export function AppShell({
  children,
  graphicReady = false,
  eventBus: providedEventBus,
  audioEnabled = false,
  audioMuted = false,
  onToggleAudio,
}: AppShellProps) {
  const localEventBus = useRef(new EventBus<PortfolioEventMap>()).current;
  const eventBus = providedEventBus ?? localEventBus;

  useEffect(() => () => eventBus.clear(), [eventBus]);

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
        className={`${styles.marker} ${graphicReady ? styles.markerHidden : ''}`}
      />
      <main className={styles.content} id="main-content">
        {children}
      </main>
    </div>
  );
}

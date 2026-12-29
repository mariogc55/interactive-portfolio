import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { EventBus } from '../core/events/event-bus';
import type { PortfolioEventMap } from '../core/events/event-types';
import { Navigation } from './navigation/Navigation';
import styles from './AppShell.module.css';

type AppShellProps = {
  children: ReactNode;
  graphicReady?: boolean;
};

export function AppShell({ children, graphicReady = false }: AppShellProps) {
  const eventBus = useRef(new EventBus<PortfolioEventMap>()).current;

  useEffect(() => () => eventBus.clear(), [eventBus]);

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        Saltar al contenido principal
      </a>
      <Navigation eventBus={eventBus} />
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

import type { ReactNode } from 'react';
import { Navigation } from './navigation/Navigation';
import styles from './AppShell.module.css';

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        Saltar al contenido principal
      </a>
      <Navigation />
      <div aria-hidden="true" className={styles.marker} />
      <main className={styles.content} id="main-content">
        {children}
      </main>
    </div>
  );
}

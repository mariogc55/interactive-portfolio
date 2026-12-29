import { AppShell } from '../components/AppShell';
import { getSiteContent } from '../content/site';
import styles from './App.module.css';

export function App() {
  const content = getSiteContent();

  return (
    <AppShell>
      <section aria-labelledby="portfolio-title" className={styles.intro}>
        <p className={styles.eyebrow}>Portafolio personal</p>
        <h1 className={styles.title} id="portfolio-title">
          {content.title}
        </h1>
        <p className={styles.description}>{content.description}</p>
        <span aria-hidden="true" className={styles.accentRule} />
      </section>
    </AppShell>
  );
}

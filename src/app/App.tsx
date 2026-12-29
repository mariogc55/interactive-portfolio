import { AppShell } from '../components/AppShell';
import { siteContent } from '../content/site';
import styles from './App.module.css';

export function App() {
  return (
    <AppShell>
      <section aria-labelledby="portfolio-title" className={styles.intro}>
        <p className={styles.eyebrow}>Portafolio personal</p>
        <h1 className={styles.title} id="portfolio-title">
          {siteContent.title}
        </h1>
        <p className={styles.description}>{siteContent.description}</p>
        <span aria-hidden="true" className={styles.accentRule} />
      </section>
    </AppShell>
  );
}

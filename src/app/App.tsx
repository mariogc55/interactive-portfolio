import { AppShell } from '../components/AppShell';
import { siteContent } from '../content/site';

export function App() {
  return (
    <AppShell>
      <section aria-labelledby="portfolio-title" className="intro">
        <p className="eyebrow">Portafolio personal</p>
        <h1 id="portfolio-title">{siteContent.title}</h1>
        <p>{siteContent.description}</p>
      </section>
    </AppShell>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { GeometricScene } from '../components/graphics/GeometricScene';
import type { SiteContent } from '../content/models';
import { getSiteContent } from '../content/site';
import { EventBus } from '../core/events/event-bus';
import type { PortfolioEventMap } from '../core/events/event-types';
import { ActivityVisibilityManager } from '../core/activity/activity-visibility-manager';
import { GraphicsQualityManager } from '../core/graphics-quality/graphics-quality-manager';
import { BrowserActivityController } from '../infrastructure/activity/browser-activity-controller';
import styles from './App.module.css';

export type AppProps = {
  readonly content?: SiteContent;
};

export function App({ content: providedContent }: AppProps = {}) {
  const content = providedContent ?? getSiteContent();
  const [rendererReady, setRendererReady] = useState(false);
  const eventBus = useRef(new EventBus<PortfolioEventMap>()).current;
  const activityManager = useRef(
    new ActivityVisibilityManager<PortfolioEventMap>({ eventBus }),
  ).current;
  const qualityManager = useRef(
    new GraphicsQualityManager<PortfolioEventMap>({ eventBus }),
  ).current;
  const pendingDestroy = useRef<ReturnType<typeof globalThis.setTimeout> | undefined>(undefined);
  const handleRendererReady = useCallback((ready: boolean) => setRendererReady(ready), []);

  useEffect(() => {
    if (pendingDestroy.current !== undefined) {
      globalThis.clearTimeout(pendingDestroy.current);
      pendingDestroy.current = undefined;
    }
    const controller = new BrowserActivityController({ eventBus, manager: activityManager });
    controller.start();
    return () => {
      controller.stop();
      pendingDestroy.current = globalThis.setTimeout(() => {
        activityManager.destroy();
        pendingDestroy.current = undefined;
      }, 0);
    };
  }, [activityManager, eventBus]);

  return (
    <AppShell eventBus={eventBus} graphicReady={rendererReady}>
      <section
        aria-labelledby="portfolio-title"
        className={`${styles.section} ${styles.intro}`}
        id="home"
      >
        <div className={styles.heroContent} data-testid="hero-content">
          <p className={styles.eyebrow}>Portafolio personal</p>
          <h1 className={styles.title} id="portfolio-title">
            {content.title}
          </h1>
          <p className={styles.description}>{content.description}</p>
          <span aria-hidden="true" className={styles.accentRule} />
        </div>
        <div className={styles.visualColumn} data-testid="hero-visual-column">
          <GeometricScene
            activityManager={activityManager}
            eventBus={eventBus}
            qualityManager={qualityManager}
            onRendererReady={handleRendererReady}
          />
        </div>
      </section>
      <section aria-labelledby="profile-label" className={styles.section} id="profile">
        <p className={styles.sectionLabel} id="profile-label">
          Perfil
        </p>
        <h2 className={styles.sectionTitle} id="profile-title">
          {content.profile.professionalTitle}
        </h2>
        <p className={styles.description}>{content.profile.summary}</p>
      </section>
      <section aria-labelledby="skills-label" className={styles.section} id="skills">
        <p className={styles.sectionLabel} id="skills-label">
          Habilidades
        </p>
        <h2 className={styles.sectionTitle} id="skills-title">
          Tecnologías y áreas de interés
        </h2>
        <ul className={styles.skillList}>
          {content.skills.map((skill) => (
            <li key={skill.id}>
              <span>{skill.name}</span>
              {skill.category ? <small>{skill.category}</small> : null}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="projects-label" className={styles.section} id="projects">
        <p className={styles.sectionLabel} id="projects-label">
          Proyectos
        </p>
        <h2 className={styles.sectionTitle} id="projects-title">
          Trabajo seleccionado
        </h2>
        <div className={styles.projectList}>
          {content.projects.map((project) => (
            <article className={styles.project} key={project.id}>
              <div>
                <p className={styles.projectPeriod}>
                  {project.startDate} — {project.endDate}
                </p>
                <h3>{project.name}</h3>
                <p className={styles.description}>{project.summary}</p>
              </div>
              {project.links?.map((link) => (
                <a href={link.href} key={link.id}>
                  Ver repositorio
                </a>
              ))}
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

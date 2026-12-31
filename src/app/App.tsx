import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import type { GraphicStatus } from '../components/AppShell';
import { GeometricScene } from '../components/graphics/GeometricScene';
import { InteractiveCharacter } from '../components/characters/InteractiveCharacter';
import type { SiteContent } from '../content/models';
import { getSiteContent } from '../content/site';
import { EventBus } from '../core/events/event-bus';
import type { PortfolioEventMap } from '../core/events/event-types';
import { ActivityVisibilityManager } from '../core/activity/activity-visibility-manager';
import { GraphicsQualityManager } from '../core/graphics-quality/graphics-quality-manager';
import { BrowserActivityController } from '../infrastructure/activity/browser-activity-controller';
import { WebAudioAdapter } from '../infrastructure/audio/web-audio-adapter';
import {
  createHomeInteractionSound,
  HOME_INTERACTION_SOUND_ID,
} from '../infrastructure/audio/home-interaction-sound';
import { AudioManager } from '../core/audio/audio-manager';
import styles from './App.module.css';

export type AppProps = {
  readonly content?: SiteContent;
};

export function App({ content: providedContent }: AppProps = {}) {
  const content = providedContent ?? getSiteContent();
  const [graphicStatus, setGraphicStatus] = useState<GraphicStatus>('initializing');
  const eventBus = useRef(new EventBus<PortfolioEventMap>()).current;
  const activityManager = useRef(
    new ActivityVisibilityManager<PortfolioEventMap>({ eventBus }),
  ).current;
  const qualityManager = useRef(
    new GraphicsQualityManager<PortfolioEventMap>({ eventBus }),
  ).current;
  const audioManager = useRef(
    new AudioManager<PortfolioEventMap>({ adapter: new WebAudioAdapter(), eventBus }),
  ).current;
  const audioRegistered = useRef(false);
  const audioEnabledRef = useRef(false);
  const audioDestroyTimer = useRef<ReturnType<typeof globalThis.setTimeout> | undefined>(undefined);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const pendingDestroy = useRef<ReturnType<typeof globalThis.setTimeout> | undefined>(undefined);
  const handleRendererReady = useCallback(
    (ready: boolean) => setGraphicStatus(ready ? 'ready' : 'suspended'),
    [],
  );
  const handleGraphicStatus = useCallback((status: GraphicStatus) => setGraphicStatus(status), []);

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

  const toggleAudio = useCallback(async () => {
    try {
      if (!audioEnabledRef.current || audioMuted) {
        if (!audioManager.snapshot.unlocked) await audioManager.unlock();
        if (!audioRegistered.current) {
          await audioManager.register(createHomeInteractionSound());
          audioRegistered.current = true;
        }
        audioManager.setMuted(false);
        audioEnabledRef.current = true;
        setAudioEnabled(true);
        setAudioMuted(false);
        return;
      }
      audioManager.setMuted(true);
      setAudioMuted(true);
    } catch {
      audioEnabledRef.current = false;
      setAudioEnabled(false);
      setAudioMuted(false);
    }
  }, [audioManager, audioMuted]);

  useEffect(() => {
    if (audioDestroyTimer.current !== undefined) {
      globalThis.clearTimeout(audioDestroyTimer.current);
      audioDestroyTimer.current = undefined;
    }
    const unsubscribeClick = eventBus.subscribe('cursor.click', () => {
      if (!audioEnabledRef.current) return;
      void audioManager.play(HOME_INTERACTION_SOUND_ID, { volume: 0.18 }).catch(() => undefined);
    });
    const unsubscribeVisibility = eventBus.subscribe('visibility.changed', ({ visibility }) => {
      audioManager.handleVisibility(visibility === 'visible');
    });
    return () => {
      unsubscribeClick();
      unsubscribeVisibility();
      audioDestroyTimer.current = globalThis.setTimeout(() => {
        audioManager.destroy();
        audioDestroyTimer.current = undefined;
      }, 0);
    };
  }, [audioManager, eventBus]);

  return (
    <AppShell
      audioEnabled={audioEnabled}
      audioMuted={audioMuted}
      eventBus={eventBus}
      graphicStatus={graphicStatus}
      onToggleAudio={toggleAudio}
    >
      <section
        aria-labelledby="portfolio-title"
        className={`${styles.section} ${styles.intro}`}
        id="home"
      >
        <div className={styles.heroContent} data-testid="hero-content">
          <p className={styles.eyebrow}>Portafolio personal</p>
          <h1 className={styles.title} id="portfolio-title">
            {content.profile.displayName}
          </h1>
          <p className={styles.heroRole}>{content.profile.professionalTitle}</p>
          <p className={styles.description}>{content.profile.summary}</p>
          <span aria-hidden="true" className={styles.accentRule} />
        </div>
        <div className={styles.visualColumn} data-testid="hero-visual-column">
          <GeometricScene
            activityManager={activityManager}
            eventBus={eventBus}
            qualityManager={qualityManager}
            onRendererReady={handleRendererReady}
            onRendererStatus={handleGraphicStatus}
          />
        </div>
      </section>
      <section
        aria-labelledby="profile-label"
        className={`${styles.section} ${styles.profileSection}`}
        id="profile"
      >
        <div className={styles.profileContent}>
          <p className={styles.sectionLabel} id="profile-label">
            Perfil
          </p>
          <h2 className={styles.sectionTitle} id="profile-title">
            {content.profile.professionalTitle}
          </h2>
          <p className={styles.description}>{content.profile.summary}</p>
          {content.profile.interests && content.profile.interests.length > 0 ? (
            <div aria-labelledby="profile-interests-label" className={styles.profileInterests}>
              <p className={styles.interestsLabel} id="profile-interests-label">
                Áreas de interés
              </p>
              <ul className={styles.interestList}>
                {content.profile.interests.map((interest) => (
                  <li key={interest}>{interest}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div className={styles.profileCharacterPanel}>
          <p className={styles.characterCaption}>Entidad modular / respuesta interactiva</p>
          <InteractiveCharacter eventBus={eventBus} />
        </div>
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

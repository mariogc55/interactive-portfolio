import { useEffect, useState } from 'react';
import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import { getNavigationSections, type NavigationSectionId } from '../../content/navigation';
import styles from './Navigation.module.css';

export function getInitialSection(): NavigationSectionId {
  if (typeof window === 'undefined') {
    return 'home';
  }

  const hash = window.location.hash.slice(1) as NavigationSectionId;
  return hash || 'home';
}

export type NavigationProps = {
  readonly eventBus?: EventBus<PortfolioEventMap>;
};

export function Navigation({ eventBus }: NavigationProps) {
  const [activeSection, setActiveSection] = useState<NavigationSectionId>(getInitialSection);
  const [animationControl, setAnimationControl] = useState({ available: false, paused: false });
  const sections = getNavigationSections();
  const reducedMotion =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

  useEffect(() => {
    const updateActiveSection = () => {
      const sectionId = getInitialSection();
      setActiveSection(sectionId);
      eventBus?.publish('navigation.section-confirmed', { sectionId, source: 'hashchange' });
    };

    window.addEventListener('hashchange', updateActiveSection);
    const unsubscribeAnimation = eventBus?.subscribe('animation.control-state-changed', (state) =>
      setAnimationControl(state),
    );
    eventBus?.publish('navigation.section-confirmed', {
      sectionId: getInitialSection(),
      source: 'initial',
    });

    return () => {
      window.removeEventListener('hashchange', updateActiveSection);
      unsubscribeAnimation?.();
    };
  }, [eventBus]);

  return (
    <header className={styles.header}>
      <div className={styles.navigationBar}>
        <a className={styles.brand} href="#home">
          Interactive Portfolio
        </a>
        <div className={styles.navigationActions}>
          <nav aria-label="Navegación principal" className={styles.navigation}>
            <ul className={styles.list}>
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    aria-current={activeSection === section.id ? 'page' : undefined}
                    className={styles.link}
                    href={section.target}
                    onClick={() =>
                      eventBus?.publish('navigation.section-requested', {
                        sectionId: section.id,
                        source: 'link',
                      })
                    }
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            aria-label={
              animationControl.paused
                ? 'Reanudar animación geométrica'
                : 'Pausar animación geométrica'
            }
            aria-pressed={animationControl.paused}
            className={styles.animationControl}
            disabled={!animationControl.available || reducedMotion}
            onClick={() =>
              eventBus?.publish('animation.control-requested', {
                action: animationControl.paused ? 'resume' : 'pause',
              })
            }
            title={animationControl.paused ? 'Reanudar animación' : 'Pausar animación'}
            type="button"
          >
            <span aria-hidden="true">{animationControl.paused ? '▶' : 'Ⅱ'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

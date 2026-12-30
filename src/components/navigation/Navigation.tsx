import { useEffect, useRef, useState } from 'react';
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
  const activeSectionRef = useRef(activeSection);
  const suppressScrollUntilRef = useRef(0);
  const [animationControl, setAnimationControl] = useState({ available: false, paused: false });
  const sections = getNavigationSections();
  const sectionIds = sections.map((section) => section.id).join('|');
  const reducedMotion =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

  useEffect(() => {
    const sectionIdList = sectionIds.split('|').filter(Boolean) as NavigationSectionId[];
    const confirmSection = (
      sectionId: NavigationSectionId,
      source: 'initial' | 'hashchange' | 'intersection',
    ): void => {
      activeSectionRef.current = sectionId;
      setActiveSection(sectionId);
      if (source === 'intersection' && window.location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      eventBus?.publish('navigation.section-confirmed', { sectionId, source });
    };

    const updateActiveSection = () => {
      suppressScrollUntilRef.current = performance.now() + 800;
      confirmSection(getInitialSection(), 'hashchange');
    };
    let scrollFrame: number | undefined;
    const syncVisibleSection = (): void => {
      scrollFrame = undefined;
      if (performance.now() < suppressScrollUntilRef.current) {
        return;
      }
      const viewportCenter = window.innerHeight / 2;
      const visibleSections = sectionIdList
        .map((sectionId) => document.getElementById(sectionId))
        .filter((section): section is HTMLElement => {
          if (!section) return false;
          const rect = section.getBoundingClientRect();
          return rect.bottom > 0 && rect.top < window.innerHeight;
        })
        .sort((first, second) => {
          const firstRect = first.getBoundingClientRect();
          const secondRect = second.getBoundingClientRect();
          return (
            Math.abs(firstRect.top + firstRect.height / 2 - viewportCenter) -
            Math.abs(secondRect.top + secondRect.height / 2 - viewportCenter)
          );
        });
      const sectionId = visibleSections[0]?.id as NavigationSectionId | undefined;
      if (sectionId && sectionId !== activeSectionRef.current) {
        confirmSection(sectionId, 'intersection');
      }
    };
    const handleScroll = (): void => {
      if (scrollFrame === undefined) {
        scrollFrame = requestAnimationFrame(syncVisibleSection);
      }
    };
    window.addEventListener('hashchange', updateActiveSection);
    window.addEventListener('scroll', handleScroll, { passive: true });
    const unsubscribeAnimation = eventBus?.subscribe('animation.control-state-changed', (state) =>
      setAnimationControl(state),
    );

    suppressScrollUntilRef.current = performance.now() + 800;
    confirmSection(getInitialSection(), 'initial');

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (performance.now() < suppressScrollUntilRef.current) {
            return;
          }
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
          const sectionId = visible?.target.id as NavigationSectionId | undefined;
          if (
            sectionId &&
            sectionIdList.includes(sectionId) &&
            sectionId !== activeSectionRef.current
          ) {
            confirmSection(sectionId, 'intersection');
          }
        },
        { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.1, 0.5, 1] },
      );
      for (const sectionId of sectionIdList) {
        const section = document.getElementById(sectionId);
        if (section) observer.observe(section);
      }
    }

    return () => {
      window.removeEventListener('hashchange', updateActiveSection);
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
      unsubscribeAnimation?.();
      observer?.disconnect();
    };
  }, [eventBus, sectionIds]);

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
                    onClick={() => {
                      suppressScrollUntilRef.current = performance.now() + 800;
                      eventBus?.publish('navigation.section-requested', {
                        sectionId: section.id,
                        source: 'link',
                      });
                    }}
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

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
  readonly audioEnabled?: boolean;
  readonly audioMuted?: boolean;
  readonly onToggleAudio?: () => void;
};

export function Navigation({
  eventBus,
  audioEnabled = false,
  audioMuted = false,
  onToggleAudio,
}: NavigationProps) {
  const [activeSection, setActiveSection] = useState<NavigationSectionId>(getInitialSection);
  const activeSectionRef = useRef(activeSection);
  const suppressScrollUntilRef = useRef(0);
  const sections = getNavigationSections();
  const sectionIds = sections.map((section) => section.id).join('|');

  useEffect(() => {
    const sectionIdList = sectionIds.split('|').filter(Boolean) as NavigationSectionId[];
    let disposed = false;
    const confirmSection = (
      sectionId: NavigationSectionId,
      source: 'initial' | 'hashchange' | 'intersection',
    ): void => {
      if (disposed) return;
      activeSectionRef.current = sectionId;
      setActiveSection(sectionId);
      if (source === 'intersection' && window.location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      eventBus?.publish('navigation.section-confirmed', { sectionId, source });
    };

    const updateActiveSection = () => {
      if (disposed) return;
      suppressScrollUntilRef.current = performance.now() + 800;
      confirmSection(getInitialSection(), 'hashchange');
    };
    let scrollFrame: number | undefined;
    const syncVisibleSection = (): void => {
      scrollFrame = undefined;
      if (disposed) return;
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
      if (disposed) return;
      if (scrollFrame === undefined) {
        scrollFrame = requestAnimationFrame(syncVisibleSection);
      }
    };
    window.addEventListener('hashchange', updateActiveSection);
    window.addEventListener('scroll', handleScroll, { passive: true });
    suppressScrollUntilRef.current = performance.now() + 800;
    confirmSection(getInitialSection(), 'initial');

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (disposed) return;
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
      disposed = true;
      window.removeEventListener('hashchange', updateActiveSection);
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
      observer?.disconnect();
    };
  }, [eventBus, sectionIds]);

  return (
    <header className={styles.header}>
      <div className={styles.navigationBar}>
        <a className={styles.brand} href="#home">
          Interactive Portfolio
        </a>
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
          aria-pressed={audioEnabled && !audioMuted}
          className={styles.audioControl}
          onClick={onToggleAudio}
          type="button"
        >
          {audioEnabled && !audioMuted ? 'Silenciar sonido' : 'Activar sonido'}
        </button>
      </div>
    </header>
  );
}

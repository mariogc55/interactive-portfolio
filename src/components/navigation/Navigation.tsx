import { useEffect, useState } from 'react';
import { getNavigationSections, type NavigationSectionId } from '../../content/navigation';
import styles from './Navigation.module.css';

export function getInitialSection(): NavigationSectionId {
  if (typeof window === 'undefined') {
    return 'home';
  }

  const hash = window.location.hash.slice(1) as NavigationSectionId;
  return hash || 'home';
}

export function Navigation() {
  const [activeSection, setActiveSection] = useState<NavigationSectionId>(getInitialSection);
  const sections = getNavigationSections();

  useEffect(() => {
    const updateActiveSection = () => {
      setActiveSection(getInitialSection());
    };

    window.addEventListener('hashchange', updateActiveSection);

    return () => window.removeEventListener('hashchange', updateActiveSection);
  }, []);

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
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

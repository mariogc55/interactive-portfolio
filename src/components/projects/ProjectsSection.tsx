import { useState } from 'react';
import type { ProjectContent } from '../../content/models';
import styles from './ProjectsSection.module.css';

type ProjectsSectionProps = {
  readonly projects: readonly ProjectContent[];
  readonly onInteraction?: () => void;
};

const VISUALS = ['inventory', 'rag', 'team', 'network', 'scanner', 'api'] as const;

export function ProjectsSection({ projects, onInteraction }: ProjectsSectionProps) {
  const categories = [
    ...new Set(projects.map((project) => project.category).filter(Boolean)),
  ] as string[];
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const visibleProjects = activeCategory
    ? projects.filter((project) => project.category === activeCategory)
    : projects;

  const handleCategoryChange = (category: string | null) => {
    setActiveCategory(category);
    setExpandedProjectId(null);
    onInteraction?.();
  };

  const toggleDetails = (projectId: string) => {
    setExpandedProjectId((currentId) => (currentId === projectId ? null : projectId));
    onInteraction?.();
  };

  return (
    <section
      aria-labelledby="projects-label"
      className={styles.section}
      data-testid="projects-section"
      id="projects"
    >
      <div className={styles.headingBlock}>
        <p className={styles.sectionLabel} id="projects-label">
          Proyectos
        </p>
        <h2 className={styles.sectionTitle} id="projects-title">
          Trabajo seleccionado
        </h2>
        <p className={styles.introduction}>
          Explora el propósito, las tecnologías y los recursos verificables de cada proyecto.
        </p>
      </div>

      <div aria-label="Filtrar proyectos" className={styles.filterBar} role="group">
        <button
          aria-pressed={activeCategory === null}
          className={styles.filterButton}
          onClick={() => handleCategoryChange(null)}
          type="button"
        >
          Todos los proyectos
        </button>
        {categories.map((category) => (
          <button
            aria-pressed={activeCategory === category}
            className={styles.filterButton}
            key={category}
            onClick={() => handleCategoryChange(category)}
            type="button"
          >
            {category}
          </button>
        ))}
      </div>

      <div className={styles.projectGrid}>
        {visibleProjects.map((project, index) => {
          const isExpanded = expandedProjectId === project.id;
          const visual = VISUALS[projects.indexOf(project) % VISUALS.length];
          return (
            <article
              className={`${styles.projectCard} ${index === 0 && activeCategory === null ? styles.projectCardFeatured : ''}`}
              data-category={project.category}
              data-testid="project-card"
              key={project.id}
            >
              <div className={styles.projectVisual} data-visual={visual} aria-hidden="true">
                <span />
              </div>
              <div className={styles.projectBody}>
                <div className={styles.projectMeta}>
                  <span>{project.category ?? 'Proyecto'}</span>
                  {project.status ? <span>{project.status}</span> : null}
                </div>
                <h3>{project.name}</h3>
                {project.startDate && project.endDate ? (
                  <p className={styles.projectPeriod}>
                    {project.startDate} — {project.endDate}
                  </p>
                ) : null}
                <p className={styles.summary}>{project.summary}</p>
                <div
                  className={styles.technologyList}
                  aria-label={`Tecnologías de ${project.name}`}
                >
                  {project.technologies?.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>
                <button
                  aria-controls={`${project.id}-details`}
                  aria-expanded={isExpanded}
                  className={styles.detailsButton}
                  onClick={() => toggleDetails(project.id)}
                  type="button"
                >
                  {isExpanded ? 'Ocultar detalles' : 'Ver detalles'}
                </button>
                {isExpanded ? (
                  <div className={styles.detailsPanel} id={`${project.id}-details`}>
                    {project.purpose ? (
                      <p>
                        <strong>Propósito</strong>
                        {project.purpose}
                      </p>
                    ) : null}
                    {project.links?.map((link) => (
                      <a href={link.href} key={link.id} rel="noreferrer" target="_blank">
                        {link.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

import { useState } from 'react';
import type { SkillContent } from '../../content/models';
import styles from './SkillsSection.module.css';

type SkillsSectionProps = {
  readonly skills: readonly SkillContent[];
};

type SkillCategory = {
  readonly id: string;
  readonly name: string;
  readonly skills: readonly SkillContent[];
};

const SHAPES = ['diamond', 'ring', 'grid', 'hexagon', 'signal'] as const;

export function SkillsSection({ skills }: SkillsSectionProps) {
  const categories = groupSkills(skills);
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id ?? '');
  const activeCategory = categories.find((category) => category.id === activeCategoryId);

  return (
    <section
      aria-labelledby="skills-label"
      className={styles.section}
      data-testid="skills-section"
      id="skills"
    >
      <div className={styles.headingBlock}>
        <p className={styles.sectionLabel} id="skills-label">
          Habilidades
        </p>
        <h2 className={styles.sectionTitle} id="skills-title">
          Tecnologías y áreas de interés
        </h2>
        <p className={styles.introduction}>
          Explora las categorías registradas y sus tecnologías asociadas.
        </p>
      </div>

      <div aria-label="Categorías de habilidades" className={styles.categoryGrid} role="list">
        {categories.map((category, index) => {
          const isActive = category.id === activeCategoryId;
          return (
            <article
              className={`${styles.categoryCard} ${isActive ? styles.categoryCardActive : ''}`}
              data-category={category.name}
              data-testid="skill-category-card"
              key={category.id}
              role="listitem"
            >
              <button
                aria-controls={`${category.id}-skills`}
                aria-pressed={isActive}
                className={styles.categoryButton}
                onClick={() => setActiveCategoryId(category.id)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={styles.categoryMark}
                  data-shape={SHAPES[index % SHAPES.length]}
                />
                <span className={styles.categoryHeading}>
                  <span className={styles.categoryName}>{category.name}</span>
                  <span className={styles.categoryCount}>
                    {category.skills.length}{' '}
                    {category.skills.length === 1 ? 'registro' : 'registros'}
                  </span>
                </span>
                <span aria-hidden="true" className={styles.categoryArrow}>
                  ↗
                </span>
              </button>
              <ul className={styles.skillList} id={`${category.id}-skills`}>
                {category.skills.map((skill) => (
                  <li key={skill.id}>
                    <span aria-hidden="true" className={styles.skillMarker} />
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      {activeCategory ? (
        <p aria-live="polite" className={styles.activeSummary} data-testid="active-skill-category">
          Categoría seleccionada: <strong>{activeCategory.name}</strong>
        </p>
      ) : null}
    </section>
  );
}

function groupSkills(skills: readonly SkillContent[]): readonly SkillCategory[] {
  const categories = new Map<string, SkillContent[]>();
  for (const skill of skills) {
    const name = skill.category ?? 'Sin categoría';
    const categorySkills = categories.get(name) ?? [];
    categorySkills.push(skill);
    categories.set(name, categorySkills);
  }

  return [...categories.entries()].map(([name, categorySkills], index) => ({
    id: `skill-category-${index}`,
    name,
    skills: categorySkills,
  }));
}

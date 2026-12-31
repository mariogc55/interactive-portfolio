import { useState } from 'react';
import type { SkillContent } from '../../content/models';
import styles from './SkillsSection.module.css';

type SkillsSectionProps = {
  readonly skills: readonly SkillContent[];
  readonly onCategoryInteraction?: () => void;
};

type SkillCategory = {
  readonly id: string;
  readonly name: string;
  readonly skills: readonly SkillContent[];
};

const SHAPES = ['diamond', 'ring', 'grid', 'hexagon', 'signal'] as const;

export function SkillsSection({ skills, onCategoryInteraction }: SkillsSectionProps) {
  const categories = groupSkills(skills);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const activeCategory = categories.find((category) => category.id === activeCategoryId);

  const selectCategory = (categoryId: string) => {
    setActiveCategoryId((currentId) => (currentId === categoryId ? null : categoryId));
    onCategoryInteraction?.();
  };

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
          Consulta los nombres registrados o selecciona una categoría para ver su contexto técnico.
        </p>
      </div>

      <div aria-label="Categorías de habilidades" className={styles.categoryGrid} role="group">
        {categories.map((category, index) => {
          const isActive = category.id === activeCategoryId;
          return (
            <button
              aria-controls="skills-details"
              aria-label={`Filtrar por ${category.name}`}
              aria-pressed={isActive}
              className={`${styles.categoryButton} ${isActive ? styles.categoryButtonActive : ''}`}
              data-category={category.name}
              data-testid="skill-category-card"
              key={category.id}
              onClick={() => selectCategory(category.id)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={styles.categoryMark}
                data-shape={SHAPES[index % SHAPES.length]}
              />
              <span className={styles.categoryName}>{category.name}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.contentFrame} id="skills-details">
        {activeCategory ? (
          <article className={styles.detailPanel} data-testid="active-skill-category">
            <div className={styles.detailHeading}>
              <p className={styles.detailLabel}>Categoría seleccionada</p>
              <h3>{activeCategory.name}</h3>
            </div>
            <ul className={styles.detailList}>
              {activeCategory.skills.map((skill) => (
                <li key={skill.id}>
                  <strong>{skill.name}</strong>
                  <span>{skill.description ?? 'Descripción no disponible.'}</span>
                </li>
              ))}
            </ul>
          </article>
        ) : (
          <div className={styles.overviewGrid} data-testid="skills-overview">
            {categories.map((category) => (
              <article className={styles.overviewGroup} key={category.id}>
                <h3>{category.name}</h3>
                <ul>
                  {category.skills.map((skill) => (
                    <li key={skill.id}>{skill.name}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div>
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

import { useState } from 'react';
import type { SkillContent } from '../../content/models';
import styles from './SkillsSection.module.css';

type SkillsSectionProps = { readonly skills: readonly SkillContent[] };
type SkillCategory = {
  readonly id: string;
  readonly name: string;
  readonly skills: readonly SkillContent[];
};
const SHAPES = ['diamond', 'ring', 'grid', 'hexagon', 'signal'] as const;

export function SkillsSection({ skills }: SkillsSectionProps) {
  const categories = groupSkills(skills);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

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
          Selecciona una categoría para concentrar la lectura; vuelve a activarla para mostrar
          todas.
        </p>
      </div>

      <ul aria-label="Categorías de habilidades" className={styles.categoryGrid}>
        {categories.map((category, index) => {
          const isActive = activeCategoryId === category.id;
          const isFiltered = activeCategoryId !== null && !isActive;
          return (
            <li
              className={`${styles.categoryCard} ${isActive ? styles.categoryCardActive : ''} ${isFiltered ? styles.categoryCardFiltered : ''}`}
              data-category={category.name}
              data-testid="skill-category-card"
              key={category.id}
            >
              <button
                aria-controls={`${category.id}-skills`}
                aria-label={`Filtrar por ${category.name}`}
                aria-pressed={isActive}
                className={styles.categoryButton}
                onClick={() => setActiveCategoryId(isActive ? null : category.id)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={styles.categoryMark}
                  data-shape={SHAPES[index % SHAPES.length]}
                />
                <span className={styles.categoryName}>{category.name}</span>
              </button>
              <ul className={styles.skillList} hidden={isFiltered} id={`${category.id}-skills`}>
                {category.skills.map((skill) => (
                  <li key={skill.id}>{skill.name}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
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

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SkillsSection } from '../../src/components/skills/SkillsSection';
import { siteContent } from '../../src/content/site';

afterEach(() => cleanup());

describe('SkillsSection', () => {
  it('shows names in the overview and descriptions only for the selected category', () => {
    render(<SkillsSection skills={siteContent.skills} />);

    expect(screen.getByTestId('skills-overview')).toBeVisible();
    expect(screen.getByText('Vue', { exact: true })).toBeVisible();
    expect(screen.queryByText(/Framework progresivo/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Filtrar por Frameworks y herramientas' }));

    expect(screen.queryByTestId('skills-overview')).not.toBeInTheDocument();
    expect(screen.getByText(/Framework progresivo/)).toBeVisible();
  });

  it('emits one interaction callback for selection and deselection', () => {
    const onCategoryInteraction = vi.fn();
    render(
      <SkillsSection onCategoryInteraction={onCategoryInteraction} skills={siteContent.skills} />,
    );
    const category = screen.getByRole('button', { name: 'Filtrar por Frameworks y herramientas' });

    fireEvent.click(category);
    fireEvent.click(category);

    expect(onCategoryInteraction).toHaveBeenCalledTimes(2);
  });
});

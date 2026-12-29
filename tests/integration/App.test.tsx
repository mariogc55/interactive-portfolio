import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';
import { siteContent } from '../../src/content/site';

describe('App', () => {
  it('renders the current application shell and semantic content', () => {
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Interactive Portfolio' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Interactive Portfolio', level: 1 })).toBeVisible();
    expect(screen.getByText('Portafolio personal')).toBeVisible();
    expect(screen.getByText('Portafolio interactivo personal.')).toBeVisible();
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '#home');
    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('href', '#profile');
    expect(screen.getByRole('link', { name: 'Habilidades' })).toHaveAttribute('href', '#skills');
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '#projects');
    expect(screen.queryByRole('link', { name: 'Contacto' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Perfil' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Habilidades' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument();
  });

  it('renders content with optional skill categories omitted', () => {
    render(
      <App
        content={{
          ...siteContent,
          skills: [{ id: 'skill-optional-category', name: 'Skill sin categoría' }],
        }}
      />,
    );

    expect(screen.getByText('Skill sin categoría')).toBeVisible();
    expect(screen.queryByText('undefined')).not.toBeInTheDocument();
  });
});

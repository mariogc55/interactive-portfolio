import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/app/App';
import { siteContent } from '../../src/content/site';

vi.mock('../../src/components/characters/InteractiveCharacter', () => ({
  InteractiveCharacter: () => <div data-testid="interactive-character-mock" />,
}));

vi.mock('../../src/infrastructure/audio/web-audio-adapter', () => ({
  WebAudioAdapter: class {
    readonly supported = true;
    async unlock(): Promise<void> {}
    async register(): Promise<void> {}
    async play() {
      return {
        finished: Promise.resolve(),
        stop() {},
        pause() {},
        resume() {},
        setVolume() {},
        destroy() {},
      };
    }
    dispose() {}
  },
}));

afterEach(() => cleanup());

describe('App', () => {
  it('renders the current application shell and semantic content', () => {
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Mario Guerrero' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mario Guerrero', level: 1 })).toBeVisible();
    expect(screen.getByText('Portafolio personal')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Frontend Developer', level: 2 })).toBeVisible();
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '#home');
    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('href', '#profile');
    expect(screen.getByRole('link', { name: 'Habilidades' })).toHaveAttribute('href', '#skills');
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '#projects');
    expect(screen.queryByRole('link', { name: 'Contacto' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Perfil' })).toBeInTheDocument();
    expect(screen.getByText('Áreas de interés')).toBeVisible();
    expect(screen.getAllByText('Retrieval-Augmented Generation (RAG)')[0]).toBeVisible();
    expect(screen.getByRole('region', { name: 'Habilidades' })).toBeInTheDocument();
    expect(screen.getByTestId('skills-section')).toBeInTheDocument();
    expect(screen.getAllByTestId('skill-category-card')).toHaveLength(5);
    expect(screen.getAllByRole('button', { name: /Filtrar por/ })).toHaveLength(5);
    expect(screen.getByText('Python', { exact: true })).toBeVisible();
    expect(screen.queryByText(/Lenguaje de programación utilizado/)).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument();
    expect(screen.getByText('Inventory Taker', { exact: true })).toBeVisible();
    expect(screen.getByText('Jetpack Compose', { exact: true })).toBeVisible();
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

  it('filters skills by category and restores the complete list', () => {
    render(<App />);
    const category = screen.getByRole('button', { name: 'Filtrar por Frameworks y herramientas' });

    expect(screen.getByText('Python', { exact: true })).toBeVisible();
    fireEvent.click(category);
    expect(category).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(
        'Framework progresivo para construir interfaces web reactivas y componentes reutilizables.',
      ),
    ).toBeVisible();
    expect(screen.queryByText('Python', { exact: true })).not.toBeInTheDocument();

    fireEvent.click(category);
    expect(screen.getByText('Python', { exact: true })).toBeVisible();
  });

  it('activates and silences audio only through the header control', async () => {
    render(<App />);
    const button = screen.getByRole('button', { name: 'Activar sonido' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button);
    expect(await screen.findByRole('button', { name: 'Silenciar sonido' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }));
    expect(screen.getByRole('button', { name: 'Activar sonido' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});

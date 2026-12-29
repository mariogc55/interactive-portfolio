import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';

describe('App', () => {
  it('renders the current application shell and semantic content', () => {
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Interactive Portfolio' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Interactive Portfolio', level: 1 })).toBeVisible();
    expect(screen.getByText('Portafolio personal')).toBeVisible();
    expect(screen.getByText('Portafolio interactivo personal.')).toBeVisible();
  });
});

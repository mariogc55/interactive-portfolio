import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../../src/components/AppShell';

describe('AppShell', () => {
  it('renders its content inside the main landmark', () => {
    render(
      <AppShell>
        <p>Contenido de prueba</p>
      </AppShell>,
    );

    expect(screen.getByRole('main')).toContainElement(screen.getByText('Contenido de prueba'));
  });
});

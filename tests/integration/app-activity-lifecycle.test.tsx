import { StrictMode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ActivityVisibilityManager } from '../../src/core/activity/activity-visibility-manager';

const mockRenderer = vi.hoisted(() => ({
  mount: vi.fn(async () => undefined),
  destroy: vi.fn(),
}));

vi.mock('../../src/infrastructure/graphics/pixi/pixi-graphics-renderer', () => ({
  PixiGraphicsRenderer: class {
    readonly mount = mockRenderer.mount;
    readonly destroy = mockRenderer.destroy;
  },
}));

import { App } from '../../src/app/App';

describe('App activity lifecycle', () => {
  it('cancels StrictMode cleanup but destroys the manager on real unmount', async () => {
    const destroy = vi.spyOn(ActivityVisibilityManager.prototype, 'destroy');
    const view = render(
      <StrictMode>
        <App />
      </StrictMode>,
    );

    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toBeVisible());
    expect(destroy).not.toHaveBeenCalled();

    view.unmount();
    await waitFor(() => expect(destroy).toHaveBeenCalledOnce());
    expect(mockRenderer.destroy).toHaveBeenCalled();
    destroy.mockRestore();
  });
});

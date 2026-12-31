import { StrictMode } from 'react';
import { render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const mockRenderer = vi.hoisted(() => ({
  shouldReject: false,
  mount: vi.fn(async () => {
    if (mockRenderer.shouldReject) {
      throw new Error('WebGL unavailable');
    }
  }),
  destroy: vi.fn(),
}));

vi.mock('../../src/infrastructure/graphics/pixi/pixi-graphics-renderer', () => ({
  PixiGraphicsRenderer: class {
    readonly mount = mockRenderer.mount;
    readonly destroy = mockRenderer.destroy;
  },
}));

import { GeometricScene } from '../../src/components/graphics/GeometricScene';

describe('GeometricScene lifecycle', () => {
  it('initializes in StrictMode and destroys renderer resources on unmount', async () => {
    mockRenderer.shouldReject = false;
    mockRenderer.mount.mockClear();
    mockRenderer.destroy.mockClear();
    const onRendererReady = vi.fn();
    const view = render(
      <StrictMode>
        <GeometricScene onRendererReady={onRendererReady} />
      </StrictMode>,
    );

    await waitFor(() => expect(onRendererReady).toHaveBeenCalledWith(true));
    expect(mockRenderer.mount).toHaveBeenCalledOnce();

    view.unmount();
    await waitFor(() => expect(mockRenderer.destroy).toHaveBeenCalledOnce());
    expect(onRendererReady).toHaveBeenLastCalledWith(false);
  });

  it('reports initialization failure and keeps cleanup safe', async () => {
    mockRenderer.shouldReject = true;
    mockRenderer.mount.mockClear();
    mockRenderer.destroy.mockClear();
    const onRendererReady = vi.fn();
    const onRendererStatus = vi.fn();
    const view = render(
      <GeometricScene onRendererReady={onRendererReady} onRendererStatus={onRendererStatus} />,
    );

    await waitFor(() => expect(onRendererReady).toHaveBeenCalledWith(false));
    expect(onRendererStatus).toHaveBeenCalledWith('failed');
    view.unmount();
    await waitFor(() => expect(mockRenderer.destroy).toHaveBeenCalledOnce());
    mockRenderer.shouldReject = false;
  });
});

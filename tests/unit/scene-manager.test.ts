import { describe, expect, it, vi } from 'vitest';
import {
  SceneLifecycleError,
  SceneManager,
  SceneManagerError,
  SceneNotFoundError,
} from '../../src/core/scenes/scene-manager';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('SceneManager', () => {
  it('registers definitions and activates their lifecycle exactly once', async () => {
    const manager = new SceneManager();
    const lifecycle = {
      activate: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      dispose: vi.fn(),
    };

    manager.register({ id: 'home', create: () => lifecycle });
    await manager.activate('home');
    await manager.pause();
    await manager.resume();

    expect(manager.has('home')).toBe(true);
    expect(manager.activeSceneId).toBe('home');
    expect(lifecycle.activate).toHaveBeenCalledOnce();
    expect(lifecycle.pause).toHaveBeenCalledOnce();
    expect(lifecycle.resume).toHaveBeenCalledOnce();

    await manager.activate('home');
    expect(lifecycle.activate).toHaveBeenCalledOnce();
    await manager.dispose();
    expect(lifecycle.dispose).toHaveBeenCalledOnce();
  });

  it('rejects duplicate definitions and missing scenes explicitly', async () => {
    const manager = new SceneManager();
    manager.register({ id: 'home', create: () => ({ dispose: vi.fn() }) });

    expect(() => manager.register({ id: 'home', create: () => ({ dispose: vi.fn() }) })).toThrow(
      SceneManagerError,
    );
    await expect(manager.activate('missing')).rejects.toBeInstanceOf(SceneNotFoundError);
  });

  it('disposes the previous scene before activating the next scene', async () => {
    const manager = new SceneManager();
    const first = { activate: vi.fn(), dispose: vi.fn() };
    const second = { activate: vi.fn(), dispose: vi.fn() };
    manager.register({ id: 'first', create: () => first });
    manager.register({ id: 'second', create: () => second });

    await manager.activate('first');
    await manager.activate('second');

    expect(first.dispose).toHaveBeenCalledOnce();
    expect(second.activate).toHaveBeenCalledOnce();
    expect(manager.activeSceneId).toBe('second');
  });

  it('cancels obsolete rapid requests and releases an instance created too late', async () => {
    const manager = new SceneManager();
    let resolveFirst: ((value: { dispose: () => void }) => void) | undefined;
    const firstDisposed = vi.fn();
    const second = { activate: vi.fn(), dispose: vi.fn() };
    manager.register({
      id: 'first',
      create: () =>
        new Promise((resolve) => {
          resolveFirst = resolve;
        }),
    });
    manager.register({ id: 'second', create: () => second });

    const firstRequest = manager.activate('first');
    await flush();
    const secondRequest = manager.activate('second');
    resolveFirst?.({ dispose: firstDisposed });

    await Promise.all([firstRequest, secondRequest]);
    await flush();
    expect(firstDisposed).toHaveBeenCalledOnce();
    expect(second.activate).toHaveBeenCalledOnce();
    expect(manager.activeSceneId).toBe('second');
  });

  it('wraps lifecycle failures and remains safely disposable', async () => {
    const manager = new SceneManager();
    manager.register({
      id: 'broken',
      create: () => ({
        activate: () => {
          throw new Error('renderer failed');
        },
        dispose: vi.fn(),
      }),
    });

    await expect(manager.activate('broken')).rejects.toMatchObject<Partial<SceneLifecycleError>>({
      name: 'SceneLifecycleError',
      sceneId: 'broken',
      operation: 'activate',
    });
    await manager.dispose();
    expect(() => manager.activate('broken')).toThrow(SceneManagerError);
  });
});

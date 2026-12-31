import { describe, expect, it, vi } from 'vitest';
import {
  calculateScrollAnimationValues,
  calculateScrollProgress,
} from '../../src/core/scroll/scroll-animation-model';
import { ScrollAnimationController } from '../../src/infrastructure/scroll/scroll-animation-controller';

describe('scroll animation model', () => {
  it('calculates a reversible normalized progress around the viewport center', () => {
    expect(calculateScrollProgress({ top: 350, height: 100, viewportHeight: 800 })).toBe(1);
    expect(calculateScrollProgress({ top: -800, height: 100, viewportHeight: 800 })).toBe(0);
    expect(calculateScrollProgress({ top: 1300, height: 100, viewportHeight: 800 })).toBe(0);
  });

  it('clamps progress and keeps visual values bounded', () => {
    expect(calculateScrollAnimationValues(-1)).toMatchObject({
      progress: 0,
      translateY: 12,
      opacity: 0.86,
      scale: 0.985,
    });
    expect(calculateScrollAnimationValues(2)).toMatchObject({
      progress: 1,
      translateY: 0,
      opacity: 1,
      scale: 1,
    });
  });
});

describe('ScrollAnimationController', () => {
  it('updates visible sections, pauses, resumes and releases styles/listeners', () => {
    const container = document.createElement('main');
    const section = document.createElement('section');
    section.getBoundingClientRect = vi.fn(() => ({
      top: 350,
      height: 100,
      bottom: 450,
      left: 0,
      right: 100,
      width: 100,
      x: 0,
      y: 350,
      toJSON: () => undefined,
    }));
    container.append(section);
    let frame: FrameRequestCallback | undefined;
    const fakeWindow = {
      innerHeight: 800,
      matchMedia: () => ({ matches: false }),
      requestAnimationFrame: vi.fn((callback: FrameRequestCallback) => {
        frame = callback;
        return 1;
      }),
      cancelAnimationFrame: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as Window;
    const fakeDocument = {
      visibilityState: 'visible',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as Document;
    const controller = new ScrollAnimationController({
      container,
      window: fakeWindow,
      document: fakeDocument,
    });

    controller.start();
    frame?.(0);
    expect(section.style.getPropertyValue('--scroll-progress')).toBe('1');
    expect(section.style.getPropertyValue('--scroll-opacity')).toBe('1');
    controller.pause();
    expect(section.style.getPropertyValue('--scroll-progress')).toBe('');
    controller.resume();
    frame?.(16);
    expect(section.style.getPropertyValue('--scroll-scale')).toBe('1');
    controller.destroy();
    expect(section.style.cssText).toBe('');
    expect(fakeWindow.removeEventListener).toHaveBeenCalled();
  });
});

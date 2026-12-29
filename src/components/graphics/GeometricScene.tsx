import { useEffect, useRef } from 'react';
import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import { SceneManager } from '../../core/scenes/scene-manager';
import { GsapAnimationAdapter } from '../../infrastructure/animation/gsap/gsap-animation-adapter';
import { GraphicalResourceRegistry } from '../../core/resources/resource-registry';
import { graphicalResourceCatalog } from '../../core/resources/graphical-resource-catalog';
import { PixiGraphicsRenderer } from '../../infrastructure/graphics/pixi/pixi-graphics-renderer';
import { getInitialSection } from '../navigation/Navigation';
import styles from './GeometricScene.module.css';

export type GeometricSceneProps = {
  readonly eventBus?: EventBus<PortfolioEventMap>;
  readonly onRendererReady: (ready: boolean) => void;
};

export function GeometricScene({ eventBus, onRendererReady }: GeometricSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      onRendererReady(false);
      return;
    }

    const manager = new SceneManager();
    manager.register({
      id: 'home',
      create: () => createGeometricScene(container, onRendererReady),
    });
    for (const sectionId of ['profile', 'skills', 'projects']) {
      manager.register({
        id: sectionId,
        create: () => ({ dispose: () => onRendererReady(false) }),
      });
    }

    const unsubscribe = eventBus?.subscribe('navigation.section-confirmed', ({ sectionId }) => {
      void manager.activate(sectionId).catch(() => onRendererReady(false));
    });
    void manager.activate(getInitialSection()).catch(() => onRendererReady(false));

    return () => {
      unsubscribe?.();
      onRendererReady(false);
      void manager.dispose();
    };
  }, [eventBus, onRendererReady]);

  return (
    <div
      aria-hidden="true"
      className={styles.scene}
      data-testid="geometric-scene"
      ref={containerRef}
    />
  );
}

function createGeometricScene(
  container: HTMLDivElement,
  onRendererReady: (ready: boolean) => void,
) {
  const renderer = new PixiGraphicsRenderer({
    stageLayout: ({ width, height }) => {
      const logicalSize = Math.min(width * 0.9, height * 0.9, 320);
      const scale = Math.max(logicalSize / 320, 0.35);
      return { x: width * 0.5 - 160 * scale, y: height * 0.5 - 160 * scale, scale };
    },
  });
  const registry = new GraphicalResourceRegistry();
  for (const resource of graphicalResourceCatalog) {
    registry.register(resource);
  }
  const instance = registry.createInstance('rf002-geometric-emblem', 'geometric-scene-emblem');
  let animation: ReturnType<GsapAnimationAdapter['create']> | undefined;

  return {
    async activate() {
      try {
        await renderer.mount(container, [instance.definition]);
        onRendererReady(true);
        const reducedMotion =
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        if (reducedMotion || typeof renderer.getAnimatableTarget !== 'function') {
          container.dataset.animationState = reducedMotion ? 'reduced-motion' : 'static';
          return;
        }

        const adapter = new GsapAnimationAdapter();
        const square = renderer.getAnimatableTarget('rf002-square');
        const triangle = renderer.getAnimatableTarget('rf002-triangle');
        const center = renderer.getAnimatableTarget('rf002-center');
        if (!square || !triangle || !center) {
          container.dataset.animationState = 'static';
          return;
        }
        container.dataset.animationState = 'playing';
        animation = adapter.create({
          paused: true,
          onUpdate: () => renderer.renderFrame(),
          onComplete: () => {
            container.dataset.animationState = 'complete';
          },
          steps: [
            { target: square, to: { rotation: Math.PI * 2 }, duration: 4, ease: 'power1.inOut' },
            {
              target: triangle,
              to: { rotation: 0.12 },
              duration: 2,
              ease: 'sine.inOut',
              position: 0,
            },
            {
              target: triangle,
              to: { rotation: -0.12 },
              duration: 2,
              ease: 'sine.inOut',
              position: 2,
            },
            {
              target: center,
              to: { scaleX: 1.25, scaleY: 1.25 },
              duration: 2,
              ease: 'sine.inOut',
              position: 0,
            },
            {
              target: center,
              to: { scaleX: 1, scaleY: 1 },
              duration: 2,
              ease: 'sine.inOut',
              position: 2,
            },
          ],
        });
        animation.play();
      } catch (error) {
        onRendererReady(false);
        throw error;
      }
    },
    dispose() {
      animation?.cancel();
      animation = undefined;
      renderer.destroy();
      registry.releaseInstance(instance.instanceId);
      registry.clear();
      onRendererReady(false);
    },
  };
}

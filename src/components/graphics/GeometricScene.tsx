import { useEffect, useRef } from 'react';
import { GsapAnimationAdapter } from '../../infrastructure/animation/gsap/gsap-animation-adapter';
import { GraphicalResourceRegistry } from '../../core/resources/resource-registry';
import { graphicalResourceCatalog } from '../../core/resources/graphical-resource-catalog';
import { PixiGraphicsRenderer } from '../../infrastructure/graphics/pixi/pixi-graphics-renderer';
import styles from './GeometricScene.module.css';

export type GeometricSceneProps = {
  readonly onRendererReady: (ready: boolean) => void;
};

export function GeometricScene({ onRendererReady }: GeometricSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      onRendererReady(false);
      return;
    }

    let disposed = false;
    const renderer = new PixiGraphicsRenderer({
      stageLayout: ({ width, height }) => {
        const logicalSize = Math.min(width * 0.9, height * 0.9, 320);
        const scale = Math.max(logicalSize / 320, 0.35);
        const centerX = width * 0.5;
        const centerY = height * 0.5;

        return {
          x: centerX - 160 * scale,
          y: centerY - 160 * scale,
          scale,
        };
      },
    });
    const registry = new GraphicalResourceRegistry();
    for (const resource of graphicalResourceCatalog) {
      registry.register(resource);
    }
    const instance = registry.createInstance('rf002-geometric-emblem', 'geometric-scene-emblem');
    let animation: ReturnType<GsapAnimationAdapter['create']> | undefined;

    renderer
      .mount(container, [instance.definition])
      .then(() => {
        if (disposed) {
          renderer.destroy();
          return;
        }
        onRendererReady(true);
        const reducedMotion =
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        if (!reducedMotion && typeof renderer.getAnimatableTarget === 'function') {
          const adapter = new GsapAnimationAdapter();
          const square = renderer.getAnimatableTarget('rf002-square');
          const triangle = renderer.getAnimatableTarget('rf002-triangle');
          const center = renderer.getAnimatableTarget('rf002-center');
          if (square && triangle && center) {
            container.dataset.animationState = 'playing';
            animation = adapter.create({
              paused: true,
              onUpdate: () => renderer.renderFrame(),
              onComplete: () => {
                container.dataset.animationState = 'complete';
              },
              steps: [
                {
                  target: square,
                  to: { rotation: Math.PI * 2 },
                  duration: 4,
                  ease: 'power1.inOut',
                },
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
          } else {
            container.dataset.animationState = 'static';
          }
        } else {
          container.dataset.animationState = reducedMotion ? 'reduced-motion' : 'static';
        }
      })
      .catch(() => {
        if (!disposed) {
          container.dataset.animationState = 'fallback';
          onRendererReady(false);
        }
      });

    return () => {
      disposed = true;
      animation?.cancel();
      renderer.destroy();
      registry.releaseInstance(instance.instanceId);
      registry.clear();
      onRendererReady(false);
    };
  }, [onRendererReady]);

  return (
    <div
      aria-hidden="true"
      className={styles.scene}
      data-testid="geometric-scene"
      ref={containerRef}
    />
  );
}

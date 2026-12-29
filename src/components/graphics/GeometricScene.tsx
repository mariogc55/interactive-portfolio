import { useEffect, useRef } from 'react';
import { createInitialComposition } from '../../core/geometry/composition';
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
        const availableWidth = width >= 768 ? width * 0.36 : width * 0.8;
        const logicalSize = Math.min(availableWidth, height * 0.8, 320);
        const scale = Math.max(logicalSize / 320, 0.35);
        const centerX = width >= 768 ? width * 0.72 : width * 0.5;
        const centerY = height * 0.5;

        return {
          x: centerX - 160 * scale,
          y: centerY - 160 * scale,
          scale,
        };
      },
    });

    renderer
      .mount(container, createInitialComposition())
      .then(() => {
        if (disposed) {
          renderer.destroy();
          return;
        }
        onRendererReady(true);
      })
      .catch(() => {
        if (!disposed) {
          onRendererReady(false);
        }
      });

    return () => {
      disposed = true;
      renderer.destroy();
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

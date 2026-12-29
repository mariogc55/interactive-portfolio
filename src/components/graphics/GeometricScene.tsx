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
    const renderer = new PixiGraphicsRenderer();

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

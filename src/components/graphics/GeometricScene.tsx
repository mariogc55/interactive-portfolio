import { useEffect, useRef } from 'react';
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

    renderer
      .mount(container, [instance.definition])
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

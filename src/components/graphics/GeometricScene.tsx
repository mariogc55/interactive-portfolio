import { useEffect, useRef, useState } from 'react';
import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import { CursorInteractionModel } from '../../core/interaction/cursor-interaction-model';
import type { CursorInteractionState } from '../../core/interaction/cursor-types';
import { SceneManager } from '../../core/scenes/scene-manager';
import { GsapAnimationAdapter } from '../../infrastructure/animation/gsap/gsap-animation-adapter';
import { GraphicalResourceRegistry } from '../../core/resources/resource-registry';
import { graphicalResourceCatalog } from '../../core/resources/graphical-resource-catalog';
import { PixiGraphicsRenderer } from '../../infrastructure/graphics/pixi/pixi-graphics-renderer';
import { CursorInteractionController } from '../../infrastructure/interaction/cursor/cursor-interaction-controller';
import { getInitialSection } from '../navigation/Navigation';
import styles from './GeometricScene.module.css';

export type GeometricSceneProps = {
  readonly eventBus?: EventBus<PortfolioEventMap>;
  readonly onRendererReady: (ready: boolean) => void;
};

export function GeometricScene({ eventBus, onRendererReady }: GeometricSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationControlRef = useRef<AnimationControl | undefined>(undefined);
  const [automaticAnimationPaused, setAutomaticAnimationPaused] = useState(false);
  const [automaticAnimationAvailable, setAutomaticAnimationAvailable] = useState(
    getInitialSection() === 'home',
  );
  const reducedMotion =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      onRendererReady(false);
      return;
    }

    const manager = new SceneManager();
    manager.register({
      id: 'home',
      create: () =>
        createGeometricScene(container, onRendererReady, eventBus, (control) => {
          animationControlRef.current = control;
        }),
    });
    for (const sectionId of ['profile', 'skills', 'projects']) {
      manager.register({
        id: sectionId,
        create: () => ({ dispose: () => onRendererReady(false) }),
      });
    }

    const unsubscribe = eventBus?.subscribe('navigation.section-confirmed', ({ sectionId }) => {
      setAutomaticAnimationAvailable(sectionId === 'home');
      setAutomaticAnimationPaused(false);
      if (sectionId !== 'home') {
        animationControlRef.current = undefined;
      }
      void manager.activate(sectionId).catch(() => onRendererReady(false));
    });
    void manager.activate(getInitialSection()).catch(() => onRendererReady(false));

    return () => {
      unsubscribe?.();
      animationControlRef.current = undefined;
      onRendererReady(false);
      void manager.dispose();
    };
  }, [eventBus, onRendererReady]);

  const toggleAutomaticAnimation = (): void => {
    if (!automaticAnimationAvailable || reducedMotion) {
      return;
    }
    if (automaticAnimationPaused) {
      animationControlRef.current?.resume();
      setAutomaticAnimationPaused(false);
    } else {
      animationControlRef.current?.pause();
      setAutomaticAnimationPaused(true);
    }
  };

  return (
    <div className={styles.sceneWrapper}>
      <div
        aria-hidden="true"
        className={styles.scene}
        data-testid="geometric-scene"
        ref={containerRef}
      />
      <button
        aria-pressed={automaticAnimationPaused}
        className={styles.animationControl}
        disabled={!automaticAnimationAvailable || reducedMotion}
        onClick={toggleAutomaticAnimation}
        type="button"
      >
        {automaticAnimationPaused ? 'Reanudar animación' : 'Pausar animación'}
      </button>
    </div>
  );
}

function createGeometricScene(
  container: HTMLDivElement,
  onRendererReady: (ready: boolean) => void,
  eventBus?: EventBus<PortfolioEventMap>,
  onAnimationControl?: (control: AnimationControl | undefined) => void,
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
  const cursorModel = new CursorInteractionModel<PortfolioEventMap>({ eventBus });
  const cursorController = new CursorInteractionController({
    element: container,
    model: cursorModel,
  });
  let responseTargets: ResponseTargets | undefined;
  const unsubscribeCursor = eventBus
    ? [
        eventBus.subscribe('cursor.move', applyCursorResponse),
        eventBus.subscribe('cursor.leave', resetCursorResponse),
        eventBus.subscribe('cursor.cancel', resetCursorResponse),
        eventBus.subscribe('cursor.reset', resetCursorResponse),
      ]
    : [];

  const pauseAnimation = (): void => {
    animation?.pause();
    container.dataset.animationState = 'paused';
  };
  const resumeAnimation = (): void => {
    animation?.resume();
    container.dataset.animationState = 'playing';
  };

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
        responseTargets = { square, triangle, center };
        container.dataset.animationState = 'playing';
        animation = adapter.create({
          paused: true,
          repeat: -1,
          onUpdate: () => renderer.renderFrame(),
          steps: [
            { target: square, to: { rotation: Math.PI * 2 }, duration: 4, ease: 'power1.inOut' },
            {
              target: triangle,
              to: { rotation: 0.12 },
              duration: 1,
              ease: 'sine.inOut',
              position: 0,
            },
            {
              target: triangle,
              to: { rotation: -0.12 },
              duration: 1.5,
              ease: 'sine.inOut',
              position: 1,
            },
            {
              target: triangle,
              to: { rotation: 0 },
              duration: 1.5,
              ease: 'sine.inOut',
              position: 2.5,
            },
            {
              target: center,
              to: { scaleX: 1.25, scaleY: 1.25 },
              duration: 1,
              ease: 'sine.inOut',
              position: 0,
            },
            {
              target: center,
              to: { scaleX: 1, scaleY: 1 },
              duration: 1,
              ease: 'sine.inOut',
              position: 1,
            },
          ],
        });
        animation.play();
        onAnimationControl?.({ pause: pauseAnimation, resume: resumeAnimation });
        cursorController.start();
      } catch (error) {
        onRendererReady(false);
        throw error;
      }
    },
    pause() {
      pauseAnimation();
    },
    resume() {
      resumeAnimation();
    },
    dispose() {
      cursorController.stop();
      for (const unsubscribe of unsubscribeCursor) {
        unsubscribe();
      }
      resetCursorResponse();
      animation?.cancel();
      animation = undefined;
      renderer.destroy();
      registry.releaseInstance(instance.instanceId);
      registry.clear();
      onRendererReady(false);
    },
  };

  function applyCursorResponse(state: CursorInteractionState): void {
    container.dataset.cursorState = state.inside ? state.activity : 'idle';
    const coordinates = state.coordinates;
    if (!responseTargets || !coordinates || !state.inside) {
      return;
    }
    responseTargets.square.x = coordinates.normalizedX * 8;
    responseTargets.square.y = coordinates.normalizedY * 8;
    responseTargets.triangle.x = coordinates.normalizedX * 14;
    responseTargets.triangle.y = coordinates.normalizedY * 14;
    responseTargets.center.x = coordinates.normalizedX * 5;
    responseTargets.center.y = coordinates.normalizedY * 5;
    renderer.renderFrame();
  }

  function resetCursorResponse(): void {
    container.dataset.cursorState = 'idle';
    if (!responseTargets) {
      return;
    }
    responseTargets.square.x = 0;
    responseTargets.square.y = 0;
    responseTargets.triangle.x = 0;
    responseTargets.triangle.y = 0;
    responseTargets.center.x = 0;
    responseTargets.center.y = 0;
    renderer.renderFrame();
  }
}

type ResponseTargets = {
  readonly square: NonNullable<ReturnType<PixiGraphicsRenderer['getAnimatableTarget']>>;
  readonly triangle: NonNullable<ReturnType<PixiGraphicsRenderer['getAnimatableTarget']>>;
  readonly center: NonNullable<ReturnType<PixiGraphicsRenderer['getAnimatableTarget']>>;
};

type AnimationControl = {
  readonly pause: () => void;
  readonly resume: () => void;
};

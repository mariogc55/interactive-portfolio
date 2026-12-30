import { useEffect, useRef } from 'react';
import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import type { ActivityVisibilityManager } from '../../core/activity/activity-visibility-manager';
import { getContinuousRotationEnd } from '../../core/animation/continuous-rotation';
import { generateProceduralComposition } from '../../core/procedural/procedural-generator';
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
  readonly activityManager?: ActivityVisibilityManager<PortfolioEventMap>;
  readonly eventBus?: EventBus<PortfolioEventMap>;
  readonly onRendererReady: (ready: boolean) => void;
};

export function GeometricScene({
  activityManager,
  eventBus,
  onRendererReady,
}: GeometricSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationControlRef = useRef<AnimationControl | undefined>(undefined);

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
        createGeometricScene(container, onRendererReady, eventBus, activityManager, (control) => {
          animationControlRef.current = control;
        }),
    });
    for (const sectionId of ['profile', 'skills', 'projects']) {
      manager.register({
        id: sectionId,
        create: () => ({ dispose: () => onRendererReady(false) }),
      });
    }

    const unsubscribeNavigation = eventBus?.subscribe(
      'navigation.section-confirmed',
      ({ sectionId }) => {
        if (!activityManager?.isDestroyed) {
          activityManager?.setSceneAvailable(sectionId === 'home');
        }
        if (sectionId !== 'home') {
          animationControlRef.current = undefined;
        }
        void manager.activate(sectionId).catch(() => onRendererReady(false));
      },
    );
    const unsubscribeActivity = eventBus?.subscribe('activity.state-changed', (state) => {
      if (!animationControlRef.current || state.manualPaused || state.reducedMotion) {
        return;
      }
      if (state.decorativeAnimationAllowed) {
        animationControlRef.current.resume();
      } else if (state.sceneAvailable) {
        animationControlRef.current.pause();
      }
    });
    if (!activityManager?.isDestroyed) {
      activityManager?.setSceneAvailable(getInitialSection() === 'home');
    }
    void manager.activate(getInitialSection()).catch(() => onRendererReady(false));

    return () => {
      unsubscribeNavigation?.();
      unsubscribeActivity?.();
      if (!activityManager?.isDestroyed) {
        activityManager?.setSceneAvailable(false);
      }
      animationControlRef.current = undefined;
      onRendererReady(false);
      void manager.dispose();
    };
  }, [activityManager, eventBus, onRendererReady]);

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
  eventBus?: EventBus<PortfolioEventMap>,
  activityManager?: ActivityVisibilityManager<PortfolioEventMap>,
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
  const proceduralResource = {
    id: 'rf008-home-decoration',
    name: 'RF-008 generated home decoration',
    type: 'geometry' as const,
    definition: generateProceduralComposition({
      id: 'rf008-home-decoration',
      seed: 20261230,
      count: 6,
      primitive: 'polygon',
      distribution: 'ring',
      bounds: { width: 320, height: 320 },
      size: { min: 3, max: 5 },
      rotation: { min: 0, max: Math.PI },
      style: {
        fill: 0xff7900,
        fillOpacity: 0.08,
        stroke: 0xff7900,
        strokeWidth: 1,
        opacity: 0.35,
        visible: true,
      },
    }),
    metadata: { source: 'project-generated' as const, license: 'Project source code' },
  };
  registry.register(proceduralResource);
  const proceduralInstance = registry.createInstance(
    proceduralResource.id,
    'rf008-home-decoration-instance',
  );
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
        await renderer.mount(container, [instance.definition, proceduralInstance.definition]);
        onRendererReady(true);
        container.dataset.proceduralCount = String(
          proceduralResource.definition.kind === 'group'
            ? proceduralResource.definition.children.length
            : 0,
        );
        const reducedMotion =
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        activityManager?.setReducedMotion(reducedMotion);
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
            {
              target: square,
              to: { rotation: getContinuousRotationEnd(square.rotation) },
              duration: 4,
              ease: 'none',
            },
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
      registry.releaseInstance(proceduralInstance.instanceId);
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

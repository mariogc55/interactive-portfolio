import { useEffect, useRef } from 'react';
import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import type { ActivityVisibilityManager } from '../../core/activity/activity-visibility-manager';
import type { GraphicsQualityManager } from '../../core/graphics-quality/graphics-quality-manager';
import { getContinuousRotationEnd } from '../../core/animation/continuous-rotation';
import type { AnimationTarget } from '../../core/animation/types';
import { ParticleSystem } from '../../core/particles/particle-system';
import { CursorInteractionModel } from '../../core/interaction/cursor-interaction-model';
import type { CursorInteractionState } from '../../core/interaction/cursor-types';
import { SceneManager } from '../../core/scenes/scene-manager';
import { SceneTransitionController } from '../../core/scenes/scene-transition-controller';
import { GsapAnimationAdapter } from '../../infrastructure/animation/gsap/gsap-animation-adapter';
import { GraphicalResourceRegistry } from '../../core/resources/resource-registry';
import { graphicalResourceCatalog } from '../../core/resources/graphical-resource-catalog';
import { PixiGraphicsRenderer } from '../../infrastructure/graphics/pixi/pixi-graphics-renderer';
import { CursorInteractionController } from '../../infrastructure/interaction/cursor/cursor-interaction-controller';
import { getInitialSection } from '../navigation/Navigation';
import styles from './GeometricScene.module.css';
import type { GraphicStatus } from '../AppShell';

export type GeometricSceneProps = {
  readonly activityManager?: ActivityVisibilityManager<PortfolioEventMap>;
  readonly eventBus?: EventBus<PortfolioEventMap>;
  readonly qualityManager?: GraphicsQualityManager<PortfolioEventMap>;
  readonly onRendererReady: (ready: boolean) => void;
  readonly onRendererStatus?: (status: GraphicStatus) => void;
};

export function GeometricScene({
  activityManager,
  eventBus,
  onRendererReady,
  qualityManager,
  onRendererStatus,
}: GeometricSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationControlRef = useRef<AnimationControl | undefined>(undefined);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      onRendererReady(false);
      onRendererStatus?.('failed');
      return;
    }

    const manager = new SceneManager();
    let hasSceneActivated = false;
    const transitionController = new SceneTransitionController({
      adapter: new GsapAnimationAdapter(),
      getTarget: (sceneId) => createSectionTransitionTarget(document.getElementById(sceneId)),
      getTargets: () =>
        ['home', 'profile', 'skills', 'projects']
          .map((sectionId) => createSectionTransitionTarget(document.getElementById(sectionId)))
          .filter((target): target is NonNullable<typeof target> => Boolean(target)),
    });
    manager.register({
      id: 'home',
      create: () =>
        createGeometricScene(
          container,
          onRendererReady,
          eventBus,
          activityManager,
          (control) => {
            animationControlRef.current = control;
          },
          qualityManager,
          onRendererStatus,
        ),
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
        onRendererStatus?.(sectionId === 'home' ? 'initializing' : 'suspended');
        if (!activityManager?.isDestroyed) {
          activityManager?.setSceneAvailable(sectionId === 'home');
        }
        qualityManager?.setSceneAvailable(sectionId === 'home');
        if (sectionId !== 'home') {
          animationControlRef.current = undefined;
        }
        if (hasSceneActivated || manager.activeSceneId !== undefined) {
          void transitionController.transition(sectionId, {
            reducedMotion:
              activityManager?.currentState.reducedMotion ??
              window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
              false,
          });
        }
        void manager
          .activate(sectionId)
          .then(() => {
            hasSceneActivated = true;
          })
          .catch(() => {
            onRendererReady(false);
            if (sectionId === 'home') onRendererStatus?.('failed');
          });
      },
    );
    const unsubscribeActivity = eventBus?.subscribe('activity.state-changed', (state) => {
      qualityManager?.setPageVisible(state.visibility === 'visible');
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
    qualityManager?.setSceneAvailable(getInitialSection() === 'home');
    const initialSection = getInitialSection();
    onRendererStatus?.(initialSection === 'home' ? 'initializing' : 'suspended');
    void manager
      .activate(initialSection)
      .then(() => {
        hasSceneActivated = true;
      })
      .catch(() => {
        onRendererReady(false);
        if (initialSection === 'home') onRendererStatus?.('failed');
      });

    return () => {
      unsubscribeNavigation?.();
      unsubscribeActivity?.();
      if (!activityManager?.isDestroyed) {
        activityManager?.setSceneAvailable(false);
      }
      qualityManager?.setSceneAvailable(false);
      animationControlRef.current = undefined;
      transitionController.destroy();
      onRendererReady(false);
      void manager.dispose();
    };
  }, [activityManager, eventBus, onRendererReady, onRendererStatus, qualityManager]);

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
  qualityManager?: GraphicsQualityManager<PortfolioEventMap>,
  onRendererStatus?: (status: GraphicStatus) => void,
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
  const particleSystem = new ParticleSystem(24);
  particleSystem.registerEmitter({
    id: 'home-click-burst',
    primitive: 'circle',
    maxParticles: 12,
    lifetimeMs: { min: 350, max: 650 },
    speed: { min: 25, max: 65 },
    directionRadians: { min: 0, max: Math.PI * 2 },
    size: { min: 2, max: 4 },
    rotationSpeed: { min: -2, max: 2 },
    style: {
      fill: 0xff7900,
      fillOpacity: 0.9,
      stroke: 0xff7900,
      strokeWidth: 1,
      opacity: 0.9,
      visible: true,
    },
    seed: 20261230,
  });
  let particlesAllowed = true;
  let lastParticleFrameAt: number | undefined;
  let previousFrameAt: number | undefined;
  let responseTargets: ResponseTargets | undefined;
  const unsubscribeCursor = eventBus
    ? [
        eventBus.subscribe('cursor.move', applyCursorResponse),
        eventBus.subscribe('cursor.leave', resetCursorResponse),
        eventBus.subscribe('cursor.cancel', resetCursorResponse),
        eventBus.subscribe('cursor.reset', resetCursorResponse),
        eventBus.subscribe('cursor.click', emitClickParticles),
      ]
    : [];
  const unsubscribeQuality = eventBus?.subscribe('graphics-quality.changed', (state) => {
    renderer.setResolution(state.profile.maxResolution);
    container.dataset.qualityProfile = state.profile.id;
    particleSystem.setEmitterBudget(
      'home-click-burst',
      state.profile.id === 'reduced' ? 4 : state.profile.id === 'medium' ? 8 : 12,
    );
  });

  const unsubscribeActivity = eventBus?.subscribe('activity.state-changed', (state) => {
    particlesAllowed = state.decorativeAnimationAllowed;
  });

  const renderFrame = (): void => {
    const now = performance.now();
    const delta = lastParticleFrameAt === undefined ? 0 : now - lastParticleFrameAt;
    lastParticleFrameAt = now;
    if (particleSystem.update(delta)) {
      container.dataset.particleActiveCount = String(particleSystem.getActiveParticles().length);
      renderer.renderDynamic(particleSystem.getGeometryNodes());
      return;
    }
    if (previousFrameAt !== undefined) {
      qualityManager?.recordFrame(now - previousFrameAt);
    }
    previousFrameAt = now;
    renderer.renderFrame();
  };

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
        onRendererStatus?.('ready');
        const reducedMotion =
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        activityManager?.setReducedMotion(reducedMotion);
        if (qualityManager) {
          renderer.setResolution(qualityManager.currentProfile.maxResolution);
          container.dataset.qualityProfile = qualityManager.currentProfile.id;
        }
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
          onUpdate: renderFrame,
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
        onRendererStatus?.('failed');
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
      unsubscribeQuality?.();
      unsubscribeActivity?.();
      resetCursorResponse();
      animation?.cancel();
      animation = undefined;
      renderer.destroy();
      registry.releaseInstance(instance.instanceId);
      registry.clear();
      particleSystem.destroy();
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

  function emitClickParticles(state: CursorInteractionState): void {
    if (!particlesAllowed) return;
    const normalizedX = state.coordinates?.normalizedX ?? 0;
    const normalizedY = state.coordinates?.normalizedY ?? 0;
    const emitted = particleSystem.emit('home-click-burst', 6, {
      x: ((normalizedX + 1) / 2) * 320,
      y: ((normalizedY + 1) / 2) * 320,
    });
    if (emitted.length > 0) {
      container.dataset.particleActiveCount = String(particleSystem.getActiveParticles().length);
      renderer.renderDynamic(particleSystem.getGeometryNodes());
    }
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

function createSectionTransitionTarget(element: HTMLElement | null): AnimationTarget | undefined {
  if (!element) return undefined;
  return {
    get x() {
      return 0;
    },
    set x(_value: number) {},
    get y() {
      return Number.parseFloat(element.style.getPropertyValue('--scene-transition-y')) || 0;
    },
    set y(value: number) {
      element.style.setProperty('--scene-transition-y', `${value}px`);
    },
    get rotation() {
      return 0;
    },
    set rotation(_value: number) {},
    get scaleX() {
      return 1;
    },
    set scaleX(_value: number) {},
    get scaleY() {
      return 1;
    },
    set scaleY(_value: number) {},
    get alpha() {
      return Number.parseFloat(element.style.opacity) || 1;
    },
    set alpha(value: number) {
      element.style.opacity = String(value);
    },
  };
}

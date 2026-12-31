/* c8 ignore file -- exercised by the real PixiJS production E2E. */
import { useEffect, useRef } from 'react';
import { CharacterAutonomyController } from '../../core/characters/character-autonomy';
import { CharacterBuilder } from '../../core/characters/character-builder';
import { CharacterReactionController } from '../../core/characters/character-reactions';
import { CharacterTrackingMachine } from '../../core/characters/character-tracking';
import type { EventBus } from '../../core/events/event-bus';
import type { PortfolioEventMap } from '../../core/events/event-types';
import type { CursorInteractionState } from '../../core/interaction/cursor-types';
import { PixiGraphicsRenderer } from '../../infrastructure/graphics/pixi/pixi-graphics-renderer';
import styles from './InteractiveCharacter.module.css';

const ORANGE = 0xff7900;
const DARK_ORANGE = 0x9a3f00;
const BLACK = 0x000000;
const TRANSITION_SMOOTHING_MS = 52;
const SMOOTHED_PART_IDS = [
  'body',
  'core',
  'halo',
  'orbit-a',
  'orbit-b',
  'sensor',
  'module-a',
  'module-b',
  'node-a',
  'node-b',
  'negative-core',
] as const;

export type InteractiveCharacterProps = { readonly eventBus?: EventBus<PortfolioEventMap> };

const definition = {
  id: 'rf014-profile-character',
  name: 'RF-014 Profile Character',
  root: {
    id: 'body',
    geometry: {
      kind: 'inline' as const,
      geometry: polygon('body-geometry', 8, 50, DARK_ORANGE, 0.12),
    },
    transform: { x: 160, y: 112 },
    children: [
      {
        id: 'core',
        geometry: {
          kind: 'inline' as const,
          geometry: polygon('core-geometry', 4, 25, ORANGE, 0.22),
        },
        transform: { x: 0, y: 0, rotation: Math.PI / 4 },
      },
      {
        id: 'halo',
        geometry: {
          kind: 'inline' as const,
          geometry: polygon('halo-geometry', 8, 68, DARK_ORANGE, 0),
        },
        transform: { x: 0, y: 0, rotation: Math.PI / 8 },
        renderOrder: -2,
      },
      {
        id: 'orbit-a',
        geometry: { kind: 'inline' as const, geometry: circle('orbit-a-geometry', 28, ORANGE) },
        transform: { x: -34, y: -18, rotation: 0 },
        renderOrder: -1,
      },
      {
        id: 'orbit-b',
        geometry: {
          kind: 'inline' as const,
          geometry: circle('orbit-b-geometry', 20, DARK_ORANGE, 0.08),
        },
        transform: { x: 34, y: 18, rotation: 0 },
        renderOrder: -1,
      },
      {
        id: 'sensor',
        geometry: {
          kind: 'inline' as const,
          geometry: line('sensor-geometry', -11, 0, 11, 0, ORANGE),
        },
        transform: { x: 0, y: 0 },
      },
      {
        id: 'module-a',
        geometry: { kind: 'inline' as const, geometry: triangle('module-a-geometry', ORANGE) },
        transform: { x: -48, y: -34, rotation: -0.35, scaleX: 0.72, scaleY: 0.72 },
      },
      {
        id: 'module-b',
        geometry: { kind: 'inline' as const, geometry: triangle('module-b-geometry', ORANGE) },
        transform: { x: 48, y: 34, rotation: Math.PI + 0.35, scaleX: 0.72, scaleY: 0.72 },
      },
      {
        id: 'node-a',
        geometry: { kind: 'inline' as const, geometry: square('node-a-geometry', 9, ORANGE, 0.3) },
        transform: { x: -70, y: -4, rotation: Math.PI / 4 },
      },
      {
        id: 'node-b',
        geometry: { kind: 'inline' as const, geometry: square('node-b-geometry', 9, ORANGE, 0.3) },
        transform: { x: 70, y: 4, rotation: Math.PI / 4 },
      },
      {
        id: 'negative-core',
        geometry: {
          kind: 'inline' as const,
          geometry: polygon('negative-core-geometry', 4, 12, BLACK, 0.95),
        },
        transform: { x: 0, y: 0, rotation: Math.PI / 4 },
      },
    ],
  },
} as const;

export function InteractiveCharacter({ eventBus }: InteractiveCharacterProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const character = new CharacterBuilder().createInstance(definition, 'rf014-profile-instance');
    const renderer = new PixiGraphicsRenderer({
      stageLayout: ({ width, height }) => {
        const scale = Math.max(Math.min(width / 320, height / 220, 1), 0.6);
        return { x: width / 2 - 160 * scale, y: height / 2 - 110 * scale, scale };
      },
    });
    let targetPosition: { x: number; y: number } | undefined;
    let frame: number | undefined;
    let lastFrameAt: number | undefined;
    let settlingFrames = 0;
    const renderedTransforms = new Map<string, CharacterTransformSnapshot>();
    let mounted = false;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const tracking = new CharacterTrackingMachine(character, {
      origin: { x: 160, y: 112 },
      target: { getPosition: () => targetPosition },
      bindings: [
        { partId: 'sensor', kind: 'rotation', maxRotation: 0.65 },
        { partId: 'body', kind: 'position', maxOffset: { x: 12, y: 8 } },
      ],
      smoothingMs: 90,
    });
    const reactions = new CharacterReactionController(character, [
      {
        kind: 'salute',
        durationMs: 720,
        priority: 2,
        cooldownMs: 350,
        onUpdate: ({ character: current, elapsedMs }) => {
          const wave = Math.sin(elapsedMs / 72) * 0.45;
          current.setPartTransform('module-a', {
            rotation: -0.35 + wave,
            scaleX: 0.82,
            scaleY: 0.82,
          });
          current.setPartTransform('body', { rotation: wave * 0.18 });
          current.setPartTransform('orbit-a', { rotation: wave * 0.8 });
          current.setPartTransform('node-a', { rotation: Math.PI / 4 + wave });
        },
        onExit: ({ character: current }) => {
          current.setPartTransform('module-a', { rotation: -0.35, scaleX: 0.72, scaleY: 0.72 });
          current.setPartTransform('body', { rotation: 0 });
          current.setPartTransform('orbit-a', { rotation: 0 });
          current.setPartTransform('node-a', { rotation: Math.PI / 4 });
        },
      },
      {
        kind: 'surprise',
        durationMs: 520,
        priority: 3,
        cooldownMs: 500,
        onUpdate: ({ character: current, elapsedMs }) => {
          const pulse = Math.sin(Math.min(elapsedMs / 520, 1) * Math.PI);
          const scale = 1 + pulse * 0.16;
          current.setPartTransform('body', {
            scaleX: scale,
            scaleY: scale,
            rotation: pulse * 0.08,
          });
          current.setPartTransform('core', { scaleX: 1 + pulse * 0.22, scaleY: 1 + pulse * 0.22 });
          current.setPartTransform('halo', { scaleX: 1 + pulse * 0.16, scaleY: 1 + pulse * 0.16 });
          current.setPartTransform('orbit-a', { x: -34 - pulse * 8, y: -18 - pulse * 5 });
          current.setPartTransform('orbit-b', { x: 34 + pulse * 8, y: 18 + pulse * 5 });
          current.setPartTransform('module-a', { x: -48 - pulse * 10, y: -34 - pulse * 8 });
          current.setPartTransform('module-b', { x: 48 + pulse * 10, y: 34 + pulse * 8 });
        },
        onExit: ({ character: current }) => {
          current.setPartTransform('body', { scaleX: 1, scaleY: 1, rotation: 0 });
          current.setPartTransform('core', { scaleX: 1, scaleY: 1 });
          current.setPartTransform('halo', { scaleX: 1, scaleY: 1 });
          current.setPartTransform('orbit-a', { x: -34, y: -18 });
          current.setPartTransform('orbit-b', { x: 34, y: 18 });
          current.setPartTransform('module-a', { x: -48, y: -34 });
          current.setPartTransform('module-b', { x: 48, y: 34 });
        },
      },
      {
        kind: 'evasion',
        durationMs: 580,
        priority: 3,
        cooldownMs: 500,
        onUpdate: ({ character: current, elapsedMs }) => {
          const progress = Math.sin(Math.min(elapsedMs / 580, 1) * Math.PI);
          current.setPartTransform('body', { x: 160 - progress * 24, rotation: -progress * 0.18 });
          current.setPartTransform('core', { rotation: Math.PI / 4 + progress * 0.5 });
          current.setPartTransform('halo', { rotation: -progress * 0.3 });
        },
        onExit: ({ character: current }) => {
          current.setPartTransform('body', { x: 160, rotation: 0 });
          current.setPartTransform('core', { rotation: Math.PI / 4 });
          current.setPartTransform('halo', { rotation: Math.PI / 8 });
        },
      },
      {
        kind: 'curiosity',
        durationMs: 840,
        priority: 1,
        cooldownMs: 250,
        onUpdate: ({ character: current, elapsedMs }) => {
          const sway = Math.sin(elapsedMs / 150) * 0.16;
          current.setPartTransform('body', { rotation: sway });
          current.setPartTransform('core', { rotation: Math.PI / 4 + sway * 2 });
          current.setPartTransform('module-a', { rotation: -0.35 - sway });
          current.setPartTransform('module-b', { rotation: Math.PI + 0.35 + sway });
          current.setPartTransform('orbit-a', { rotation: sway * 2 });
          current.setPartTransform('orbit-b', { rotation: -sway * 2 });
        },
        onExit: ({ character: current }) => {
          current.setPartTransform('body', { rotation: 0 });
          current.setPartTransform('core', { rotation: Math.PI / 4 });
          current.setPartTransform('module-a', { rotation: -0.35 });
          current.setPartTransform('module-b', { rotation: Math.PI + 0.35 });
          current.setPartTransform('orbit-a', { rotation: 0 });
          current.setPartTransform('orbit-b', { rotation: 0 });
        },
      },
    ]);

    const resetAutonomyVisuals = (): void => {
      character.setPartTransform('body', { x: 160, y: 112, rotation: 0, scaleX: 1, scaleY: 1 });
      character.setPartTransform('core', { rotation: Math.PI / 4, scaleX: 1, scaleY: 1 });
      character.setPartTransform('module-a', {
        x: -48,
        y: -34,
        rotation: -0.35,
        scaleX: 0.72,
        scaleY: 0.72,
      });
      character.setPartTransform('module-b', {
        x: 48,
        y: 34,
        rotation: Math.PI + 0.35,
        scaleX: 0.72,
        scaleY: 0.72,
      });
      character.setPartTransform('halo', {
        x: 0,
        y: 0,
        rotation: Math.PI / 8,
        scaleX: 1,
        scaleY: 1,
      });
      character.setPartTransform('orbit-a', { x: -34, y: -18, rotation: 0, scaleX: 1, scaleY: 1 });
      character.setPartTransform('orbit-b', { x: 34, y: 18, rotation: 0, scaleX: 1, scaleY: 1 });
      character.setPartTransform('node-a', {
        x: -70,
        y: -4,
        rotation: Math.PI / 4,
        scaleX: 1,
        scaleY: 1,
      });
      character.setPartTransform('node-b', {
        x: 70,
        y: 4,
        rotation: Math.PI / 4,
        scaleX: 1,
        scaleY: 1,
      });
    };
    const autonomy = new CharacterAutonomyController(character, {
      seed: 0x15f015,
      movementBounds: { minX: 136, maxX: 184, minY: 94, maxY: 130 },
      initialDelayMs: 1_400,
      restDurationMs: 2_200,
      exploreDurationMs: 1_100,
      gestureDurationMs: 720,
      transformDurationMs: 600,
      recoveryMs: 900,
      priority: 1,
      transformChance: 0.7,
      onReset: resetAutonomyVisuals,
      callbacks: {
        rest: {
          onUpdate: ({ character: current, elapsedMs }) => {
            const breathe = 1 + Math.sin(elapsedMs / 420) * 0.035;
            current.setPartTransform('core', { scaleX: breathe, scaleY: breathe });
            current.setPartTransform('orbit-a', { rotation: Math.sin(elapsedMs / 600) * 0.08 });
          },
          onExit: ({ character: current }) =>
            current.setPartTransform('core', { rotation: Math.PI / 4, scaleX: 1, scaleY: 1 }),
        },
        explore: {
          onUpdate: ({ character: current, progress, origin, target }) => {
            if (!origin || !target) return;
            const eased = progress * progress * (3 - 2 * progress);
            current.setPartTransform('body', {
              x: origin.x + (target.x - origin.x) * eased,
              y: origin.y + (target.y - origin.y) * eased,
              rotation: Math.sin(progress * Math.PI) * 0.08,
            });
          },
          onExit: ({ character: current, target }) =>
            current.setPartTransform('body', {
              x: target?.x ?? 160,
              y: target?.y ?? 112,
              rotation: 0,
            }),
        },
        gesture: {
          onUpdate: ({ character: current, elapsedMs }) => {
            const wave = Math.sin(elapsedMs / 76) * 0.28;
            current.setPartTransform('module-a', { rotation: -0.35 + wave });
            current.setPartTransform('module-b', { rotation: Math.PI + 0.35 - wave });
            current.setPartTransform('core', { rotation: Math.PI / 4 + wave * 0.5 });
            current.setPartTransform('orbit-a', { rotation: wave });
            current.setPartTransform('orbit-b', { rotation: -wave });
          },
          onExit: ({ character: current }) => {
            current.setPartTransform('module-a', { rotation: -0.35 });
            current.setPartTransform('module-b', { rotation: Math.PI + 0.35 });
            current.setPartTransform('core', { rotation: Math.PI / 4 });
            current.setPartTransform('orbit-a', { rotation: 0 });
            current.setPartTransform('orbit-b', { rotation: 0 });
          },
        },
        transform: {
          onUpdate: ({ character: current, progress }) => {
            const pulse = Math.sin(progress * Math.PI);
            const scale = 1 + pulse * 0.1;
            current.setPartTransform('body', { scaleX: scale, scaleY: scale });
            current.setPartTransform('core', {
              scaleX: 1 + pulse * 0.18,
              scaleY: 1 + pulse * 0.18,
              rotation: Math.PI / 4 + pulse * 0.32,
            });
            const moduleScale = 0.72 + pulse * 0.12;
            current.setPartTransform('module-a', { scaleX: moduleScale, scaleY: moduleScale });
            current.setPartTransform('module-b', { scaleX: moduleScale, scaleY: moduleScale });
            current.setPartTransform('halo', {
              scaleX: 1 + pulse * 0.14,
              scaleY: 1 + pulse * 0.14,
            });
          },
          onExit: resetAutonomyVisuals,
        },
      },
    });
    if (reducedMotion) autonomy.pause();

    const renderCharacter = (deltaMs = 16): void => {
      const render = (renderer as unknown as { render?: (nodes: readonly unknown[]) => void })
        .render;
      if (typeof render !== 'function') return;
      const smoothing = 1 - Math.exp(-Math.max(deltaMs, 0) / TRANSITION_SMOOTHING_MS);
      for (const partId of SMOOTHED_PART_IDS) {
        const target = character.getPartSnapshot(partId).transform;
        const previous = renderedTransforms.get(partId) ?? target;
        const next = {
          x: interpolate(previous.x, target.x, smoothing),
          y: interpolate(previous.y, target.y, smoothing),
          rotation: interpolateAngle(previous.rotation, target.rotation, smoothing),
          scaleX: interpolate(previous.scaleX, target.scaleX, smoothing),
          scaleY: interpolate(previous.scaleY, target.scaleY, smoothing),
        };
        character.setPartTransform(partId, next);
        renderedTransforms.set(partId, next);
      }
      render.call(renderer, [character.getRenderable()]);
    };
    const startLoop = (): void => {
      const canRender = typeof (renderer as unknown as { render?: unknown }).render === 'function';
      if (reducedMotion || !canRender || frame !== undefined) return;
      frame = requestAnimationFrame(update);
    };
    const update = (timestamp: number): void => {
      frame = undefined;
      if (disposed || !mounted) return;
      const delta =
        lastFrameAt === undefined ? 16 : Math.max(0, Math.min(timestamp - lastFrameAt, 50));
      lastFrameAt = timestamp;
      tracking.update(delta);
      autonomy.update(delta);
      reactions.update(delta);
      renderCharacter(delta);
      container.dataset.reactionState = reactions.snapshot.kind ?? 'idle';
      container.dataset.autonomyState = autonomy.snapshot.stateId;
      if (
        targetPosition ||
        reactions.snapshot.active ||
        settlingFrames > 0 ||
        autonomy.snapshot.status === 'running' ||
        autonomy.snapshot.recoveryMs > 0
      ) {
        if (!targetPosition) settlingFrames -= 1;
        startLoop();
      }
    };
    const setTargetFromPointer = (event: PointerEvent): void => {
      if (disposed) return;
      const bounds = container.getBoundingClientRect();
      targetPosition = {
        x: ((event.clientX - bounds.left) / Math.max(bounds.width, 1)) * 320,
        y: ((event.clientY - bounds.top) / Math.max(bounds.height, 1)) * 220,
      };
      settlingFrames = 18;
      startLoop();
    };
    const clearTarget = (): void => {
      if (disposed) return;
      targetPosition = undefined;
      settlingFrames = 18;
      startLoop();
    };
    const publishInteraction = (event?: PointerEvent): void => {
      eventBus?.publish('cursor.click', createCharacterInteractionState(event));
    };
    const reactToPointer = (event: PointerEvent): void => {
      setTargetFromPointer(event);
      autonomy.interruptForInteraction();
      if (reactions.trigger(event.pointerType === 'touch' ? 'curiosity' : 'salute'))
        publishInteraction(event);
      if (reducedMotion) {
        container.dataset.reactionState = reactions.snapshot.kind ?? 'idle';
        renderCharacter();
      }
      startLoop();
    };
    const reactToKeyboard = (event: KeyboardEvent): void => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      autonomy.interruptForInteraction();
      if (reactions.trigger('curiosity')) publishInteraction();
      if (reducedMotion) {
        container.dataset.reactionState = reactions.snapshot.kind ?? 'idle';
        renderCharacter();
      }
      startLoop();
    };

    container.addEventListener('pointermove', setTargetFromPointer);
    container.addEventListener('pointerleave', clearTarget);
    container.addEventListener('pointerdown', reactToPointer);
    container.addEventListener('keydown', reactToKeyboard);
    const unsubscribeActivity = eventBus?.subscribe('activity.state-changed', (state) => {
      const animationAllowed =
        state.visibility === 'visible' &&
        state.focus === 'focused' &&
        !state.manualPaused &&
        !state.reducedMotion;
      if (animationAllowed) autonomy.resume();
      else autonomy.pause();
    });
    const mount = async (): Promise<void> => {
      try {
        await renderer.mount(container, [character.getRenderable()]);
        if (disposed) {
          renderer.destroy();
          return;
        }
        mounted = true;
        container.dataset.reactionState = 'idle';
        container.dataset.autonomyState = autonomy.snapshot.stateId;
        if (!reducedMotion) startLoop();
      } catch {
        if (!disposed) container.dataset.reactionState = 'error';
      }
    };
    void mount();
    return () => {
      disposed = true;
      mounted = false;
      container.removeEventListener('pointermove', setTargetFromPointer);
      container.removeEventListener('pointerleave', clearTarget);
      container.removeEventListener('pointerdown', reactToPointer);
      container.removeEventListener('keydown', reactToKeyboard);
      unsubscribeActivity?.();
      if (frame !== undefined) cancelAnimationFrame(frame);
      tracking.destroy();
      reactions.destroy();
      autonomy.destroy();
      character.destroy();
      renderer.destroy();
    };
  }, [eventBus]);

  return (
    <div
      aria-label="Personaje geométrico interactivo: mueve el puntero o pulsa para provocar una reacción"
      className={styles.character}
      data-autonomy-state="rest"
      data-reaction-state="idle"
      ref={containerRef}
      role="img"
      tabIndex={0}
    />
  );
}

function polygon(id: string, sides: number, radius: number, fill: number, fillOpacity = 0) {
  return {
    id,
    kind: 'polygon' as const,
    sides,
    radius,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill, fillOpacity, stroke: fill, strokeWidth: 2, opacity: 1, visible: true },
  };
}

function triangle(id: string, fill: number) {
  return {
    id,
    kind: 'triangle' as const,
    vertices: [
      { x: 0, y: -18 },
      { x: 12, y: 10 },
      { x: -12, y: 10 },
    ] as const,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill, fillOpacity: 0.18, stroke: fill, strokeWidth: 2, opacity: 1, visible: true },
  };
}

function circle(id: string, radius: number, stroke: number, fillOpacity = 0) {
  return {
    id,
    kind: 'circle' as const,
    radius,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill: stroke, fillOpacity, stroke, strokeWidth: 2, opacity: 1, visible: true },
  };
}

function square(id: string, size: number, fill: number, fillOpacity = 0) {
  return {
    id,
    kind: 'square' as const,
    size,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill, fillOpacity, stroke: fill, strokeWidth: 2, opacity: 1, visible: true },
  };
}

function line(
  id: string,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  stroke: number,
) {
  return {
    id,
    kind: 'line' as const,
    start: { x: startX, y: startY },
    end: { x: endX, y: endY },
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill: stroke, stroke, strokeWidth: 5, opacity: 1, visible: true },
  };
}

function createCharacterInteractionState(event?: PointerEvent): CursorInteractionState {
  return {
    availability: 'available' as const,
    activity: 'idle' as const,
    inside: true,
    velocity: { x: 0, y: 0 },
    direction: { x: 0, y: 0 },
    speed: 0,
    buttons: event?.buttons ?? 1,
    pointerType:
      event?.pointerType === 'mouse' ||
      event?.pointerType === 'touch' ||
      event?.pointerType === 'pen'
        ? event.pointerType
        : ('unknown' as const),
    contact: 'none' as const,
    timestamp: performance.now(),
  };
}

type CharacterTransformSnapshot = {
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly scaleX: number;
  readonly scaleY: number;
};

function interpolate(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

function interpolateAngle(from: number, to: number, progress: number): number {
  const shortestDelta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + shortestDelta * progress;
}

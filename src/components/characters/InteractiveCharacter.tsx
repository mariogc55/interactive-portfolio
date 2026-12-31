/* c8 ignore file -- exercised by the real PixiJS production E2E. */
import { useEffect, useRef } from 'react';
import { CharacterBuilder } from '../../core/characters/character-builder';
import { CharacterReactionController } from '../../core/characters/character-reactions';
import { CharacterTrackingMachine } from '../../core/characters/character-tracking';
import { PixiGraphicsRenderer } from '../../infrastructure/graphics/pixi/pixi-graphics-renderer';
import styles from './InteractiveCharacter.module.css';

const definition = {
  id: 'rf014-profile-character',
  name: 'RF-014 Profile Character',
  root: {
    id: 'body',
    geometry: {
      kind: 'inline' as const,
      geometry: circle('body-geometry', 34, 0xff7900),
    },
    transform: { x: 160, y: 112 },
    children: [
      {
        id: 'head',
        geometry: { kind: 'inline' as const, geometry: circle('head-geometry', 20, 0xf5f5f5) },
        transform: { x: 0, y: -30 },
      },
      {
        id: 'eye',
        geometry: { kind: 'inline' as const, geometry: circle('eye-geometry', 5, 0x000000) },
        transform: { x: 12, y: -32 },
      },
      {
        id: 'arm',
        geometry: {
          kind: 'inline' as const,
          geometry: rectangle('arm-geometry', 48, 9, 0xff7900),
        },
        transform: { x: 34, y: 10 },
        pivot: { x: 24, y: 0 },
      },
    ],
  },
} as const;

export function InteractiveCharacter() {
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
    let mounted = false;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const tracking = new CharacterTrackingMachine(character, {
      origin: () => character.getPartSnapshot('body').transform,
      target: { getPosition: () => targetPosition },
      bindings: [{ partId: 'eye', kind: 'rotation', maxRotation: 0.65 }],
      smoothingMs: 90,
    });
    const reactions = new CharacterReactionController(character, [
      {
        kind: 'salute',
        durationMs: 650,
        priority: 2,
        cooldownMs: 350,
        onUpdate: ({ character: current, elapsedMs }) =>
          current.setPartTransform('arm', { rotation: Math.sin(elapsedMs / 70) * 0.65 }),
      },
      {
        kind: 'surprise',
        durationMs: 450,
        priority: 3,
        cooldownMs: 500,
        onUpdate: ({ character: current, elapsedMs }) => {
          const scale = 1 + Math.sin(Math.min(elapsedMs / 450, 1) * Math.PI) * 0.18;
          current.setPartTransform('body', { scaleX: scale, scaleY: scale });
        },
        onExit: ({ character: current }) =>
          current.setPartTransform('body', { scaleX: 1, scaleY: 1 }),
      },
      {
        kind: 'evasion',
        durationMs: 500,
        priority: 3,
        cooldownMs: 500,
        onEnter: ({ character: current }) => current.setPartTransform('body', { x: 148 }),
        onExit: ({ character: current }) => current.setPartTransform('body', { x: 160 }),
      },
      {
        kind: 'curiosity',
        durationMs: 800,
        priority: 1,
        cooldownMs: 250,
        onUpdate: ({ character: current, elapsedMs }) =>
          current.setPartTransform('head', { rotation: Math.sin(elapsedMs / 160) * 0.12 }),
        onExit: ({ character: current }) => current.setPartTransform('head', { rotation: 0 }),
      },
    ]);

    const startLoop = (): void => {
      if (reducedMotion || frame !== undefined) return;
      frame = requestAnimationFrame(update);
    };
    const update = (timestamp: number): void => {
      frame = undefined;
      if (disposed || !mounted) return;
      const delta = lastFrameAt === undefined ? 16 : Math.min(timestamp - lastFrameAt, 50);
      lastFrameAt = timestamp;
      tracking.update(delta);
      reactions.update(delta);
      renderer.render([character.getRenderable()]);
      container.dataset.reactionState = reactions.snapshot.kind ?? 'idle';
      if (targetPosition || reactions.snapshot.active || settlingFrames > 0) {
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
    const reactToPointer = (event: PointerEvent): void => {
      setTargetFromPointer(event);
      reactions.trigger(event.pointerType === 'touch' ? 'curiosity' : 'salute');
      startLoop();
    };
    const reactToKeyboard = (event: KeyboardEvent): void => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      reactions.trigger('curiosity');
      startLoop();
    };

    container.addEventListener('pointermove', setTargetFromPointer);
    container.addEventListener('pointerleave', clearTarget);
    container.addEventListener('pointerdown', reactToPointer);
    container.addEventListener('keydown', reactToKeyboard);

    const mount = async (): Promise<void> => {
      try {
        await renderer.mount(container, [character.getRenderable()]);
        if (disposed) {
          renderer.destroy();
          return;
        }
        mounted = true;
        container.dataset.reactionState = 'idle';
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
      if (frame !== undefined) cancelAnimationFrame(frame);
      tracking.destroy();
      reactions.destroy();
      character.destroy();
      renderer.destroy();
    };
  }, []);

  return (
    <div
      aria-label="Personaje geométrico interactivo: mueve el puntero o pulsa para provocar una reacción"
      className={styles.character}
      data-reaction-state="idle"
      ref={containerRef}
      role="img"
      tabIndex={0}
    />
  );
}

function circle(id: string, radius: number, fill: number) {
  return {
    id,
    kind: 'circle' as const,
    radius,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill, stroke: fill, strokeWidth: 2, opacity: 1, visible: true },
  };
}

function rectangle(id: string, width: number, height: number, fill: number) {
  return {
    id,
    kind: 'rectangle' as const,
    width,
    height,
    transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    style: { fill, stroke: fill, strokeWidth: 2, opacity: 1, visible: true },
  };
}

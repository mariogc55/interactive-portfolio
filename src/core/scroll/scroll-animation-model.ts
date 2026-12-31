export type ScrollSectionMetrics = {
  readonly top: number;
  readonly height: number;
  readonly viewportHeight: number;
};

export type ScrollAnimationValues = {
  readonly progress: number;
  readonly translateY: number;
  readonly opacity: number;
  readonly scale: number;
};

export function calculateScrollProgress(metrics: ScrollSectionMetrics): number {
  const viewportHeight = Math.max(metrics.viewportHeight, 1);
  const height = Math.max(metrics.height, 1);
  const center = metrics.top + height / 2;
  const viewportCenter = viewportHeight / 2;
  const distance = Math.abs(center - viewportCenter);
  return clamp(1 - distance / (viewportHeight * 0.9), 0, 1);
}

export function calculateScrollAnimationValues(
  progress: number,
  maxTranslateY = 12,
): ScrollAnimationValues {
  const normalized = clamp(progress, 0, 1);
  return {
    progress: normalized,
    translateY: (1 - normalized) * maxTranslateY,
    opacity: 0.86 + normalized * 0.14,
    scale: 0.985 + normalized * 0.015,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

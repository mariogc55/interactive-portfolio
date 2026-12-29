export function getContinuousRotationEnd(initialRotation: number, turns = 1): number {
  if (!Number.isFinite(initialRotation) || !Number.isFinite(turns) || turns <= 0) {
    throw new Error('Continuous rotation requires finite positive turns.');
  }
  return initialRotation + Math.PI * 2 * turns;
}

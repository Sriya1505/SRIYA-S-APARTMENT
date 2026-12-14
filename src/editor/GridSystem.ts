export const GRID_SIZE = 20;

export function snapToGrid(value: number, freePlacement = false): number {
  if (freePlacement) return Math.round(value);
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

export function snapPointToGrid(
  x: number,
  y: number,
  freePlacement = false
): { x: number; y: number } {
  return {
    x: snapToGrid(x, freePlacement),
    y: snapToGrid(y, freePlacement),
  };
}

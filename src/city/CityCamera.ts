import { CITY_WORLD_H, CITY_WORLD_W } from './cityData';

export const CITY_VIEW_W = 1440;
export const CITY_VIEW_H = 900;

/**
 * Smooth clamped responsive camera following Sriya across the 2880x1260 Open City World.
 * Adapts viewW & viewH proportionally on mobile portrait, landscape, tablet, and desktop.
 */
export function computeCityCamera(
  playerX: number,
  playerY: number,
  viewW = CITY_VIEW_W,
  viewH = CITY_VIEW_H
): { camX: number; camY: number } {
  const desiredX = playerX - viewW / 2;
  const desiredY = playerY - viewH / 2;
  const camX = Math.max(0, Math.min(CITY_WORLD_W - viewW, Math.round(desiredX)));
  const camY = Math.max(0, Math.min(CITY_WORLD_H - viewH, Math.round(desiredY)));
  return { camX, camY };
}

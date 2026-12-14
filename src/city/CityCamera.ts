import { CITY_WORLD_H, CITY_WORLD_W } from './cityData';

export const CITY_VIEW_W = 1440;
export const CITY_VIEW_H = 900;

/**
 * Smooth clamped camera following Sriya across the 2880x1260 Open City World.
 */
export function computeCityCamera(
  playerX: number,
  playerY: number
): { camX: number; camY: number } {
  const desiredX = playerX - CITY_VIEW_W / 2;
  const desiredY = playerY - CITY_VIEW_H / 2;
  const camX = Math.max(0, Math.min(CITY_WORLD_W - CITY_VIEW_W, Math.round(desiredX)));
  const camY = Math.max(0, Math.min(CITY_WORLD_H - CITY_VIEW_H, Math.round(desiredY)));
  return { camX, camY };
}

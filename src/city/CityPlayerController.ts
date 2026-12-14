import {
  CITY_FOOT_SPEC,
  findNearestWalkablePoint,
  resolveCharacterCollision,
} from '../character/CharacterCollision';
import { RectCollider, WalkBounds } from '../engine/collisionSystem';
import { CITY_COLLIDERS, CITY_WORLD_H, CITY_WORLD_W } from './cityData';
import { CityRect, TransportMode } from './cityTypes';

export const CITY_WALK_BOUNDS: WalkBounds = {
  minX: 76,
  maxX: CITY_WORLD_W - 76,
  minY: 472,
  maxY: CITY_WORLD_H - 64,
};

export function getCityMoveSpeed(transport: TransportMode, sprinting: boolean): number {
  if (transport === 'scooter') return sprinting ? 390 : 320;
  if (transport === 'bicycle') return sprinting ? 310 : 255;
  return sprinting ? 235 : 160;
}

function toRectColliders(extraColliders: CityRect[] = []): RectCollider[] {
  const base: RectCollider[] = CITY_COLLIDERS.map((r, i) => ({
    id: `city-col-${i}`,
    label: `City Block ${i + 1}`,
    x: r.x,
    y: r.y,
    w: r.w,
    h: r.h,
    category: 'static',
  }));
  if (extraColliders.length === 0) return base;
  return [
    ...base,
    ...extraColliders.map((r, i) => ({
      id: `city-extra-${i}`,
      label: `City Obstacle ${i + 1}`,
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      category: 'static' as const,
    })),
  ];
}

export function resolveSafeCityPoint(
  targetX: number,
  targetY: number,
  extraColliders: CityRect[] = []
): { x: number; y: number } {
  return findNearestWalkablePoint(
    targetX,
    targetY,
    CITY_WALK_BOUNDS,
    toRectColliders(extraColliders),
    CITY_FOOT_SPEC
  );
}

/**
 * Unified axis-separated sliding + corner-nudge + anti-trap collision resolver
 * for Sriya exploring the 2880x1260 Open City World (shared with Apartment engine).
 */
export function resolveCityMovement(
  curX: number,
  curY: number,
  dx: number,
  dy: number,
  extraColliders: CityRect[] = []
): { x: number; y: number; blocked: boolean } {
  return resolveCharacterCollision(
    curX,
    curY,
    dx,
    dy,
    CITY_WALK_BOUNDS,
    toRectColliders(extraColliders),
    CITY_FOOT_SPEC
  );
}

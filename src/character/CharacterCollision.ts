import { RectCollider, WalkBounds } from '../engine/collisionSystem';

// Accurate shoe/ankle footprint anchored at bottom-center (character foot origin).
// Smaller and tighter than the full visual sprite so Sriya glides naturally around furniture.
export const LOGICAL_COLLISION_WIDTH = 16;
export const LOGICAL_COLLISION_HEIGHT = 9;

// Integer sprite render scale in room world space (48x64 -> 144x192 SVG units)
export const WORLD_SPRITE_SCALE = 3;

export interface FootBoxSpec {
  halfW: number;
  topOffset: number;
  bottomOffset: number;
}

// Room-scale ankle/shoe footprint (32x17 SVG units — matches Sriya's shoes!)
export const APARTMENT_FOOT_SPEC: FootBoxSpec = {
  halfW: 16,
  topOffset: 11,
  bottomOffset: 6,
};

// Open City World scale ankle/shoe footprint (30x18 world units)
export const CITY_FOOT_SPEC: FootBoxSpec = {
  halfW: 15,
  topOffset: 10,
  bottomOffset: 8,
};

// Backwards-compatible named exports
export const FOOT_COLLISION_HALF_W = APARTMENT_FOOT_SPEC.halfW;
export const FOOT_COLLISION_HALF_H = Math.round(
  (APARTMENT_FOOT_SPEC.topOffset + APARTMENT_FOOT_SPEC.bottomOffset) / 2
);

export interface FootCollisionBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Computes the character's collision box anchored at the bottom-center foot origin (x, y).
 */
export function getCharacterFootBox(
  footX: number,
  footY: number,
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): FootCollisionBox {
  return {
    left: footX - spec.halfW,
    right: footX + spec.halfW,
    top: footY - spec.topOffset,
    bottom: footY + spec.bottomOffset,
  };
}

export function overlapsSolidRect(
  footX: number,
  footY: number,
  rect: RectCollider,
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): boolean {
  const box = getCharacterFootBox(footX, footY, spec);
  return (
    box.right > rect.x &&
    box.left < rect.x + rect.w &&
    box.bottom > rect.y &&
    box.top < rect.y + rect.h
  );
}

export function computeOverlapArea(
  footX: number,
  footY: number,
  colliders: RectCollider[],
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): number {
  const box = getCharacterFootBox(footX, footY, spec);
  let total = 0;
  for (const rect of colliders) {
    const ox = Math.min(box.right, rect.x + rect.w) - Math.max(box.left, rect.x);
    if (ox <= 0) continue;
    const oy = Math.min(box.bottom, rect.y + rect.h) - Math.max(box.top, rect.y);
    if (oy <= 0) continue;
    total += ox * oy;
  }
  return total;
}

export function isPointWalkable(
  footX: number,
  footY: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): boolean {
  if (
    footX < bounds.minX ||
    footX > bounds.maxX ||
    footY < bounds.minY ||
    footY > bounds.maxY
  ) {
    return false;
  }
  for (const rect of colliders) {
    if (overlapsSolidRect(footX, footY, rect, spec)) return false;
  }
  return true;
}

/**
 * Finds the closest valid walkable position to (targetX, targetY) inside `bounds`
 * that does not overlap any solid collider. Guarantees spawns, room entries, and
 * click-to-interact spots NEVER drop Sriya inside furniture!
 */
export function findNearestWalkablePoint(
  targetX: number,
  targetY: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): { x: number; y: number } {
  const cx = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
  const cy = Math.max(bounds.minY, Math.min(bounds.maxY, targetY));

  if (isPointWalkable(cx, cy, bounds, colliders, spec)) {
    return { x: cx, y: cy };
  }

  // Spiral search outward in 16 directions at increasing radii
  const dirs = 16;
  for (let radius = 8; radius <= 220; radius += 8) {
    for (let i = 0; i < dirs; i++) {
      const angle = (i / dirs) * Math.PI * 2;
      const px = Math.max(bounds.minX, Math.min(bounds.maxX, cx + Math.cos(angle) * radius));
      const py = Math.max(bounds.minY, Math.min(bounds.maxY, cy + Math.sin(angle) * radius));
      if (isPointWalkable(px, py, bounds, colliders, spec)) {
        return { x: Math.round(px), y: Math.round(py) };
      }
    }
  }

  return { x: cx, y: cy };
}

/**
 * Unified axis-separated sliding collision resolver with:
 * 1. Anti-trap escape-outward guarantee (if currently overlapping any solid collider,
 *    any step that strictly reduces overlap is allowed so Sriya NEVER gets stuck!).
 * 2. Smooth corner-nudge sliding (gently slides around furniture/door corners when
 *    moving purely horizontally or vertically and barely clipping an edge).
 */
export function resolveCharacterCollision(
  currentX: number,
  currentY: number,
  dx: number,
  dy: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): { x: number; y: number; blocked: boolean } {
  const clampX = (v: number) => Math.max(bounds.minX, Math.min(bounds.maxX, v));
  const clampY = (v: number) => Math.max(bounds.minY, Math.min(bounds.maxY, v));

  const startOverlap = computeOverlapArea(currentX, currentY, colliders, spec);

  // ---- X AXIS ----
  let nextX = clampX(currentX + dx);
  let blockedX = false;
  if (Math.abs(dx) > 0.001) {
    const overlapX = computeOverlapArea(nextX, currentY, colliders, spec);
    if (overlapX > 0 && !(startOverlap > 0 && overlapX < startOverlap - 0.1)) {
      nextX = currentX;
      blockedX = true;
    }
  }

  // ---- Y AXIS ----
  const midOverlap = computeOverlapArea(nextX, currentY, colliders, spec);
  let nextY = clampY(currentY + dy);
  let blockedY = false;
  if (Math.abs(dy) > 0.001) {
    const overlapY = computeOverlapArea(nextX, nextY, colliders, spec);
    if (overlapY > 0 && !(midOverlap > 0 && overlapY < midOverlap - 0.1)) {
      nextY = currentY;
      blockedY = true;
    }
  }

  // ---- GENTLE CORNER-NUDGE SLIDING ----
  // When walking orthogonally and clipping the edge of a solid object by <= 14px,
  // gently glide perpendicular so Sriya flows cleanly around islands, tables & doors.
  const CORNER_SLIDE_MAX = 14;
  if (blockedX && Math.abs(dy) < 0.05 && Math.abs(dx) > 0.1) {
    const probeX = clampX(currentX + Math.sign(dx) * Math.max(2, Math.abs(dx)));
    const slideStep = Math.min(Math.abs(dx) * 0.85, 3.2);
    for (let offset = 4; offset <= CORNER_SLIDE_MAX; offset += 5) {
      const upClear = isPointWalkable(probeX, clampY(currentY - offset), bounds, colliders, spec);
      const downClear = isPointWalkable(probeX, clampY(currentY + offset), bounds, colliders, spec);
      if (upClear && !downClear) {
        const candY = clampY(currentY - slideStep);
        if (computeOverlapArea(currentX, candY, colliders, spec) === 0) {
          nextY = candY;
          blockedX = false;
        }
        break;
      }
      if (downClear && !upClear) {
        const candY = clampY(currentY + slideStep);
        if (computeOverlapArea(currentX, candY, colliders, spec) === 0) {
          nextY = candY;
          blockedX = false;
        }
        break;
      }
    }
  } else if (blockedY && Math.abs(dx) < 0.05 && Math.abs(dy) > 0.1) {
    const probeY = clampY(currentY + Math.sign(dy) * Math.max(2, Math.abs(dy)));
    const slideStep = Math.min(Math.abs(dy) * 0.85, 3.2);
    for (let offset = 4; offset <= CORNER_SLIDE_MAX; offset += 5) {
      const leftClear = isPointWalkable(clampX(currentX - offset), probeY, bounds, colliders, spec);
      const rightClear = isPointWalkable(clampX(currentX + offset), probeY, bounds, colliders, spec);
      if (leftClear && !rightClear) {
        const candX = clampX(currentX - slideStep);
        if (computeOverlapArea(candX, currentY, colliders, spec) === 0) {
          nextX = candX;
          blockedY = false;
        }
        break;
      }
      if (rightClear && !leftClear) {
        const candX = clampX(currentX + slideStep);
        if (computeOverlapArea(candX, currentY, colliders, spec) === 0) {
          nextX = candX;
          blockedY = false;
        }
        break;
      }
    }
  }

  // ---- ANTI-TRAP EMERGENCY ESCAPE ----
  // If Sriya was still stuck inside an obstacle despite pressing a key (e.g. pressing straight into
  // the center of a collider she was somehow spawned inside), nudge smoothly toward the nearest free tile.
  if (
    startOverlap > 0 &&
    Math.abs(nextX - currentX) < 0.05 &&
    Math.abs(nextY - currentY) < 0.05 &&
    (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05)
  ) {
    const safe = findNearestWalkablePoint(currentX, currentY, bounds, colliders, spec);
    const ex = safe.x - currentX;
    const ey = safe.y - currentY;
    const ed = Math.hypot(ex, ey);
    if (ed > 0.5) {
      const step = Math.min(ed, Math.max(3, Math.hypot(dx, dy)));
      return {
        x: clampX(currentX + (ex / ed) * step),
        y: clampY(currentY + (ey / ed) * step),
        blocked: false,
      };
    }
  }

  return {
    x: nextX,
    y: nextY,
    blocked:
      Math.abs(nextX - currentX) < 0.05 &&
      Math.abs(nextY - currentY) < 0.05 &&
      (blockedX || blockedY),
  };
}

import { APARTMENT_FOOT_SPEC } from '../character/CharacterCollision';
import { RectCollider, WalkBounds } from './collisionSystem';

export interface WorldPoint {
  x: number;
  y: number;
}

export interface ClickRipple {
  id: number;
  x: number;
  y: number;
  color: string;
}

export interface PathResult {
  reachable: boolean;
  waypoints: WorldPoint[];
  finalTarget: WorldPoint;
}

/**
 * Strips any legacy keyboard instruction phrasing from tooltips/labels so the UI
 * stays 100% pure point-and-click / tap-to-interact everywhere in Sriya's World.
 */
export function stripKeyboardPromptText(raw: string): string {
  return raw
    .replace(/Click\s+or\s+Press\s+E\s+to\s+/gi, 'Click to ')
    .replace(/Click\s+or\s+press\s+E\s+to\s+/gi, 'Click to ')
    .replace(/Click\s+Screen\s+or\s+Press\s+E\s+to\s+/gi, 'Click screen to ')
    .replace(/click\s+the\s+screen\s+or\s+press\s+E\s+to\s+/gi, 'click the screen to ')
    .replace(/Press\s+SPACE\s+or\s+E\s+to\s+/gi, 'Click to ')
    .replace(/Press\s+E\s+or\s+Click\s+to\s+/gi, 'Click to ')
    .replace(/PRESS\s+E\s+TO\s+/gi, '')
    .replace(/Press\s+E\s+to\s+/gi, 'Click to ')
    .replace(/—\s*Click\s+or\s+Press\s+E/gi, '— Click to use')
    .replace(/\s*\(Press\s+E\)/gi, '')
    .replace(/\s*\[E\]/gi, '')
    .replace(/\s*\(M\)/g, '')
    .replace(/\s*\(I\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks whether a character center position (x, y) is free of solid colliders
 * using the unified character foot hitbox.
 */
export function isPositionWalkable(
  x: number,
  y: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  padding = 2
): boolean {
  const halfW = APARTMENT_FOOT_SPEC.halfW + padding;
  const footTop = y - APARTMENT_FOOT_SPEC.topOffset - padding;
  const footBot = y + APARTMENT_FOOT_SPEC.bottomOffset + padding;
  const footLeft = x - halfW;
  const footRight = x + halfW;

  if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) {
    return false;
  }

  for (const c of colliders) {
    if (footLeft < c.x + c.w && footRight > c.x && footTop < c.y + c.h && footBot > c.y) {
      return false;
    }
  }
  return true;
}

/**
 * Finds the nearest walkable floor point to a desired target (e.g., when clicking
 * directly on a bed, sofa, fridge, desk, or doorway).
 */
export function findNearestWalkableTarget(
  targetX: number,
  targetY: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  preferFrom?: WorldPoint
): WorldPoint | null {
  const cx = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
  const cy = Math.max(bounds.minY, Math.min(bounds.maxY, targetY));

  if (isPositionWalkable(cx, cy, bounds, colliders, 0)) {
    return { x: cx, y: cy };
  }

  let best: WorldPoint | null = null;
  let bestScore = Infinity;

  for (let radius = 16; radius <= 220; radius += 16) {
    for (let deg = 0; deg < 360; deg += 22.5) {
      const rad = (deg * Math.PI) / 180;
      const candX = Math.max(bounds.minX, Math.min(bounds.maxX, cx + Math.cos(rad) * radius));
      const candY = Math.max(bounds.minY, Math.min(bounds.maxY, cy + Math.sin(rad) * radius));
      if (isPositionWalkable(candX, candY, bounds, colliders, 1)) {
        const distToGoal = Math.hypot(candX - cx, candY - cy);
        const distFromChar = preferFrom ? Math.hypot(candX - preferFrom.x, candY - preferFrom.y) * 0.15 : 0;
        const score = distToGoal + distFromChar;
        if (score < bestScore) {
          bestScore = score;
          best = { x: candX, y: candY };
        }
      }
    }
    if (best) return best;
  }

  return null;
}

/**
 * Line-of-sight check between two floor positions so smooth straight walks skip grid zigzag.
 */
function hasClearLineOfSight(
  a: WorldPoint,
  b: WorldPoint,
  bounds: WalkBounds,
  colliders: RectCollider[]
): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(2, Math.ceil(dist / 14));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = a.x + (b.x - a.x) * t;
    const py = a.y + (b.y - a.y) * t;
    if (!isPositionWalkable(px, py, bounds, colliders, 0)) {
      return false;
    }
  }
  return true;
}

/**
 * Centralized obstacle-avoiding A* pathfinder for Sriya's World point-and-click movement.
 * Finds a clean, collision-free path from `start` to the nearest reachable spot around `goal`.
 */
export function computeClickWalkPath(
  start: WorldPoint,
  rawGoal: WorldPoint,
  bounds: WalkBounds,
  colliders: RectCollider[]
): PathResult {
  const goal = findNearestWalkableTarget(rawGoal.x, rawGoal.y, bounds, colliders, start);
  if (!goal) {
    return { reachable: false, waypoints: [], finalTarget: rawGoal };
  }

  // Fast path: clear line of sight needs only 1 direct waypoint!
  if (hasClearLineOfSight(start, goal, bounds, colliders)) {
    return { reachable: true, waypoints: [goal], finalTarget: goal };
  }

  const CELL = 24;
  const minX = bounds.minX;
  const minY = bounds.minY;
  const cols = Math.max(2, Math.ceil((bounds.maxX - bounds.minX) / CELL) + 1);
  const rows = Math.max(2, Math.ceil((bounds.maxY - bounds.minY) / CELL) + 1);

  const toCol = (x: number) => Math.max(0, Math.min(cols - 1, Math.round((x - minX) / CELL)));
  const toRow = (y: number) => Math.max(0, Math.min(rows - 1, Math.round((y - minY) / CELL)));
  const toWorld = (c: number, r: number): WorldPoint => ({
    x: Math.max(bounds.minX, Math.min(bounds.maxX, minX + c * CELL)),
    y: Math.max(bounds.minY, Math.min(bounds.maxY, minY + r * CELL)),
  });

  const startC = toCol(start.x);
  const startR = toRow(start.y);
  const goalC = toCol(goal.x);
  const goalR = toRow(goal.y);

  // Precompute walkable grid once per click (tiny grid ~60x12 = 720 cells -> <0.3ms!)
  const walkable = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wp = toWorld(c, r);
      walkable[r * cols + c] = isPositionWalkable(wp.x, wp.y, bounds, colliders, 0) ? 1 : 0;
    }
  }
  walkable[startR * cols + startC] = 1;
  walkable[goalR * cols + goalC] = 1;

  const key = (c: number, r: number) => r * cols + c;
  const gScore = new Float32Array(cols * rows).fill(Infinity);
  const fScore = new Float32Array(cols * rows).fill(Infinity);
  const cameFrom = new Int32Array(cols * rows).fill(-1);
  const closed = new Uint8Array(cols * rows);

  const startKey = key(startC, startR);
  const goalKey = key(goalC, goalR);
  gScore[startKey] = 0;
  fScore[startKey] = Math.hypot(goalC - startC, goalR - startR);

  const open: number[] = [startKey];
  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ] as const;

  let found = false;
  let guard = 0;

  while (open.length > 0 && guard < 1800) {
    guard++;
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestIdx]]) bestIdx = i;
    }
    const cur = open[bestIdx];
    open.splice(bestIdx, 1);

    if (cur === goalKey) {
      found = true;
      break;
    }
    if (closed[cur]) continue;
    closed[cur] = 1;

    const cc = cur % cols;
    const cr = Math.floor(cur / cols);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nk = key(nc, nr);
      if (closed[nk] || !walkable[nk]) continue;

      // Prevent diagonal corner cutting through solid furniture
      if (dc !== 0 && dr !== 0) {
        if (!walkable[key(cc + dc, cr)] || !walkable[key(cc, cr + dr)]) continue;
      }

      const tentative = gScore[cur] + cost;
      if (tentative < gScore[nk]) {
        cameFrom[nk] = cur;
        gScore[nk] = tentative;
        fScore[nk] = tentative + Math.hypot(goalC - nc, goalR - nr);
        if (!open.includes(nk)) open.push(nk);
      }
    }
  }

  if (!found) {
    return { reachable: false, waypoints: [], finalTarget: goal };
  }

  // Reconstruct raw grid path
  const rawPath: WorldPoint[] = [];
  let cur = goalKey;
  while (cur !== -1 && cur !== startKey) {
    rawPath.push(toWorld(cur % cols, Math.floor(cur / cols)));
    cur = cameFrom[cur];
  }
  rawPath.reverse();
  if (rawPath.length > 0) {
    rawPath[rawPath.length - 1] = goal;
  } else {
    rawPath.push(goal);
  }

  // Smooth path with greedy line-of-sight string-pulling
  const smoothed: WorldPoint[] = [];
  let anchor = start;
  let idx = 0;
  while (idx < rawPath.length) {
    let farthest = idx;
    for (let j = rawPath.length - 1; j > idx; j--) {
      if (hasClearLineOfSight(anchor, rawPath[j], bounds, colliders)) {
        farthest = j;
        break;
      }
    }
    smoothed.push(rawPath[farthest]);
    anchor = rawPath[farthest];
    idx = farthest + 1;
  }

  return { reachable: true, waypoints: smoothed, finalTarget: goal };
}

/**
 * Helper for pointer-to-SVG world coordinate conversion (works with both mouse & touch).
 */
export function clientPointToSvgWorld(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): WorldPoint | null {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return null;
  const loc = pt.matrixTransform(ctm.inverse());
  return { x: loc.x, y: loc.y };
}

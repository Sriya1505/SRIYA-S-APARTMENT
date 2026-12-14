import { STEP_STOOL_HOME_POS } from './CookingController';

export type UpperCupboardId = 'upper-left-cupboard' | 'upper-right-cupboard';

export interface UpperCupboardAnchor {
  id: UpperCupboardId;
  label: string;
  stoolX: number;
  stoolY: number;
  standX: number;
  standY: number;
}

export const UPPER_CUPBOARD_ANCHORS: Record<UpperCupboardId, UpperCupboardAnchor> = {
  'upper-left-cupboard': {
    id: 'upper-left-cupboard',
    label: 'Upper Left Cupboard',
    stoolX: 433,
    stoolY: 642,
    standX: 433,
    standY: 654,
  },
  'upper-right-cupboard': {
    id: 'upper-right-cupboard',
    label: 'Upper Right Cupboard',
    stoolX: 1112,
    stoolY: 642,
    standX: 1112,
    standY: 654,
  },
};

export function findNearestUpperCupboard(
  charX: number,
  charY: number
): UpperCupboardAnchor | null {
  if (charY > 716) return null;
  let best: UpperCupboardAnchor | null = null;
  let bestDist = 115;
  for (const anchor of Object.values(UPPER_CUPBOARD_ANCHORS)) {
    const dist = Math.abs(charX - anchor.stoolX);
    if (dist < bestDist) {
      bestDist = dist;
      best = anchor;
    }
  }
  return best;
}

export function isStoolAtHome(pos: { x: number; y: number }): boolean {
  return Math.hypot(pos.x - STEP_STOOL_HOME_POS.x, pos.y - STEP_STOOL_HOME_POS.y) < 18;
}

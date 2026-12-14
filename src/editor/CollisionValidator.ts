import { APARTMENT_ROOMS } from '../data/apartmentData';
import { RoomId } from '../types/apartment';
import { getCatalogItem } from './catalog';
import { PlacedFurnitureItem } from './CustomizationContext';

export interface PlacementValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Validates room boundaries, door clearance, walkable entrance safety,
 * and same-layer furniture overlap so furniture never traps Sriya or blocks doors.
 */
export function validateFurniturePlacement(
  roomId: RoomId,
  catalogId: string,
  x: number,
  y: number,
  scale: number,
  rotation: number,
  existingItems: PlacedFurnitureItem[],
  ignoreUid?: string
): PlacementValidationResult {
  const item = getCatalogItem(catalogId);
  if (!item) return { valid: false, reason: 'Unknown furniture item' };

  const room = APARTMENT_ROOMS[roomId];
  if (!room) return { valid: false, reason: 'Unknown room' };

  const rotated90 = rotation % 180 !== 0;
  const w = (rotated90 ? item.h : item.w) * scale;
  const h = (rotated90 ? item.w : item.h) * scale;

  // 1. Room Wall / Floor Boundaries
  if (x < 90 || x + w > 1350) {
    return { valid: false, reason: 'Keep furniture inside the room walls' };
  }

  if (item.layer === 'wall') {
    if (y < 76 || y + h > 530) {
      return { valid: false, reason: 'Wall decor must be placed on the wall area' };
    }
  } else if (item.layer === 'rug') {
    if (y < 625 || y + h > 865) {
      return { valid: false, reason: 'Rugs must be placed flat on the floor' };
    }
  } else {
    if (y + h < room.walkBounds.minY - 36 || y + h > 860) {
      return { valid: false, reason: 'Place floor furniture within the room floor area' };
    }
  }

  // 2. Door Clearance & Walkable Entrance Protection (floor items only)
  if (item.layer === 'floor') {
    const footY = y + h;
    const footTop = Math.max(y, footY - Math.min(h, 46));

    for (const door of room.doors) {
      const dx = door.spawnX;
      const dy = door.spawnY;
      // Protect a 92x74 clear walkway around every doorway spawn point
      const doorLeft = dx - 46;
      const doorRight = dx + 46;
      const doorTop = dy - 38;
      const doorBottom = dy + 36;

      const blocksDoor =
        x < doorRight && x + w > doorLeft && footTop < doorBottom && footY > doorTop;
      if (blocksDoor) {
        return { valid: false, reason: `Keep doorway to ${door.label} clear!` };
      }
    }
  }

  // 3. Prevent Overlapping Same-Layer Furniture
  const others = existingItems.filter((p) => p.uid !== ignoreUid);
  for (const o of others) {
    const oMeta = getCatalogItem(o.catalogId);
    if (!oMeta || oMeta.layer !== item.layer) continue;
    const oRot = (o.rotation ?? 0) % 180 !== 0;
    const ow = (oRot ? oMeta.h : oMeta.w) * o.scale;
    const oh = (oRot ? oMeta.w : oMeta.h) * o.scale;
    const margin = item.allowFreePlacement ? 4 : 8;
    const overlaps =
      x < o.x + ow - margin &&
      x + w - margin > o.x &&
      y < o.y + oh - margin &&
      y + h - margin > o.y;
    if (overlaps) {
      return { valid: false, reason: `Overlaps ${oMeta.name}` };
    }
  }

  return { valid: true };
}

import { APARTMENT_ROOMS } from '../data/apartmentData';
import { DoorConnection, RoomId } from '../types/apartment';

/**
 * Finds the shortest connected room-to-room path using BFS over real doors.
 */
export function findRoomRoute(from: RoomId, to: RoomId): RoomId[] {
  if (from === to) return [from];

  const queue: RoomId[][] = [[from]];
  const visited = new Set<RoomId>([from]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    const room = APARTMENT_ROOMS[current];

    for (const door of room.doors) {
      if (door.locked) continue;
      const next = door.targetRoom;
      if (next === to) return [...path, next];
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [from];
}

/**
 * Finds the matching entrance door in `targetRoom` when arriving from `fromRoom`.
 */
export function findEntranceDoor(
  targetRoom: RoomId,
  fromRoom: RoomId,
  preferredDoorId?: string
): DoorConnection | undefined {
  const room = APARTMENT_ROOMS[targetRoom];
  if (preferredDoorId) {
    const exact = room.doors.find((d) => d.id === preferredDoorId);
    if (exact) return exact;
  }
  return room.doors.find((d) => d.targetRoom === fromRoom);
}

/**
 * Computes a clean walkable spawn point right inside the entrance doorway
 * so entering a room always places the character directly by the door they walked through.
 */
export function getEntranceSpawnForDoor(
  roomId: RoomId,
  entranceDoor?: DoorConnection
): { x: number; y: number; facing: 'left' | 'right' | 'front' | 'back' } {
  const room = APARTMENT_ROOMS[roomId];
  if (!entranceDoor) {
    return { x: room.spawnX, y: room.spawnY, facing: 'front' };
  }

  if (entranceDoor.spawnX !== undefined && entranceDoor.spawnY !== undefined) {
    const facing =
      entranceDoor.side === 'left'
        ? 'right'
        : entranceDoor.side === 'right'
        ? 'left'
        : entranceDoor.side === 'bottom'
        ? 'back'
        : 'front';
    return { x: entranceDoor.spawnX, y: entranceDoor.spawnY, facing };
  }

  const bounds = room.walkBounds;
  if (entranceDoor.side === 'left') {
    return {
      x: Math.max(bounds.minX + 18, 175),
      y: Math.min(bounds.maxY - 20, Math.max(bounds.minY + 30, 680)),
      facing: 'right',
    };
  }
  if (entranceDoor.side === 'right') {
    return {
      x: Math.min(bounds.maxX - 18, 1265),
      y: Math.min(bounds.maxY - 20, Math.max(bounds.minY + 30, 680)),
      facing: 'left',
    };
  }
  if (entranceDoor.side === 'top') {
    return {
      x: Math.min(bounds.maxX - 30, Math.max(bounds.minX + 30, entranceDoor.x)),
      y: bounds.minY + 26,
      facing: 'front',
    };
  }
  // bottom entrance
  return {
    x: Math.min(bounds.maxX - 30, Math.max(bounds.minX + 30, entranceDoor.x)),
    y: bounds.maxY - 22,
    facing: 'back',
  };
}

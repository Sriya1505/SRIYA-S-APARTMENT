import { CITY_NPCS, CITY_WORLD_W } from './cityData';

export interface LiveNpcState {
  id: string;
  x: number;
  y: number;
  facingLeft: boolean;
  step: number;
}

export interface LiveVehicleState {
  id: string;
  kind: 'car-pink' | 'car-blue' | 'bus' | 'taxi';
  x: number;
  y: number;
  vx: number;
  w: number;
  h: number;
}

export function createInitialVehicles(): LiveVehicleState[] {
  return [
    { id: 'veh-bus', kind: 'bus', x: 520, y: 604, vx: 78, w: 124, h: 42 },
    { id: 'veh-pink', kind: 'car-pink', x: 1620, y: 608, vx: 112, w: 78, h: 34 },
    { id: 'veh-taxi', kind: 'taxi', x: 2240, y: 678, vx: -102, w: 76, h: 34 },
    { id: 'veh-blue', kind: 'car-blue', x: 960, y: 678, vx: -92, w: 78, h: 34 },
  ];
}

export function stepVehicles(
  vehicles: LiveVehicleState[],
  dt: number,
  playerX: number,
  playerY: number
): LiveVehicleState[] {
  return vehicles.map((v) => {
    // Safety slow-down if Sriya is crossing right in front of the vehicle!
    const dist = Math.hypot(v.x + v.w / 2 - playerX, v.y + v.h / 2 - playerY);
    const speedFactor = dist < 115 ? 0.15 : 1;
    let nextX = v.x + v.vx * dt * speedFactor;
    if (v.vx > 0 && nextX > CITY_WORLD_W + 140) nextX = -160;
    if (v.vx < 0 && nextX < -180) nextX = CITY_WORLD_W + 120;
    return { ...v, x: nextX };
  });
}

export function computeNpcPositions(timeSec: number): LiveNpcState[] {
  return CITY_NPCS.map((npc, idx) => {
    const wave = Math.sin(timeSec * 0.65 + idx * 1.3);
    const cosWave = Math.cos(timeSec * 0.65 + idx * 1.3);
    return {
      id: npc.id,
      x: Math.round(npc.startX + wave * npc.patrolDx),
      y: Math.round(npc.startY + wave * npc.patrolDy),
      facingLeft: cosWave * npc.patrolDx < 0,
      step: Math.floor(timeSec * 4 + idx) % 2,
    };
  });
}

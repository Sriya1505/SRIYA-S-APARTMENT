import { CharacterAnimState, CharacterDirection } from './characterTypes';

// Exact logical movement speeds from specification
export const WALK_SPEED_LOGICAL = 120; // pixels/second
export const RUN_SPEED_LOGICAL = 190; // pixels/second

// Room world projection scale (keeps pacing natural on 1440x900 room viewport)
export const WORLD_MOVEMENT_MULTIPLIER = 2;

export const WALK_SPEED_WORLD = WALK_SPEED_LOGICAL * WORLD_MOVEMENT_MULTIPLIER; // 240 world px/s
export const RUN_SPEED_WORLD = RUN_SPEED_LOGICAL * WORLD_MOVEMENT_MULTIPLIER; // 380 world px/s

export type NormalizedMoveKey = 'up' | 'down' | 'left' | 'right' | 'shift';

/**
 * Maps physical KeyboardEvent key/code to a canonical movement control so releasing
 * keys while holding Shift, CapsLock, or non-English layouts NEVER leaves stuck keys.
 */
export function normalizeMovementKey(e: KeyboardEvent): NormalizedMoveKey | null {
  const code = e.code;
  const key = e.key.toLowerCase();
  if (code === 'KeyW' || code === 'ArrowUp' || key === 'w' || key === 'arrowup') return 'up';
  if (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'arrowdown') return 'down';
  if (code === 'KeyA' || code === 'ArrowLeft' || key === 'a' || key === 'arrowleft') return 'left';
  if (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'arrowright') return 'right';
  if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') return 'shift';
  return null;
}

/**
 * Safely blurs any focused button/control after a modal or menu closes so keyboard
 * gameplay shortcuts (WASD, Space, E) never stay trapped inside a closed UI button.
 */
export function releaseTrappedFocus(): void {
  const active = document.activeElement as HTMLElement | null;
  if (
    active &&
    active !== document.body &&
    active.tagName !== 'INPUT' &&
    active.tagName !== 'TEXTAREA' &&
    active.tagName !== 'SELECT' &&
    !active.isContentEditable
  ) {
    active.blur();
  }
}

export interface MovementInput {
  vx: number;
  vy: number;
  running: boolean;
  customSpeed?: number;
}

export interface MovementStep {
  dx: number;
  dy: number;
  moving: boolean;
  direction: CharacterDirection | null;
  animState: CharacterAnimState;
}

/**
 * Computes normalized diagonal movement delta and facing direction.
 * - Keyboard vectors (|v| = sqrt(2)) normalize strictly to 1.0 so diagonal is never faster.
 * - Analog joystick vectors (0 < |v| <= 1) preserve smooth variable speed up to max speed.
 */
export function computeCharacterMovement(
  input: MovementInput,
  dtSeconds: number
): MovementStep {
  const { vx, vy, running, customSpeed } = input;
  const len = Math.hypot(vx, vy);
  if (len < 0.01) {
    return { dx: 0, dy: 0, moving: false, direction: null, animState: 'IDLE' };
  }

  // Clamp magnitude to <= 1 so diagonal movement NEVER exceeds orthogonal speed
  const scale = len > 1 ? 1 / len : 1;
  const nx = vx * scale;
  const ny = vy * scale;
  const speed = customSpeed ?? (running ? RUN_SPEED_WORLD : WALK_SPEED_WORLD);

  const dx = nx * speed * dtSeconds;
  const dy = ny * speed * dtSeconds;

  let direction: CharacterDirection;
  if (Math.abs(nx) >= Math.abs(ny)) {
    direction = nx < 0 ? 'left' : 'right';
  } else {
    direction = ny < 0 ? 'back' : 'front';
  }

  return {
    dx,
    dy,
    moving: true,
    direction,
    animState: running ? 'RUNNING' : 'WALKING',
  };
}

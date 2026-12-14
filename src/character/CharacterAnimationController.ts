import { CharacterAnimState, CharacterDirection } from './characterTypes';
import { CharacterFacing, CharacterPose } from '../types/apartment';

export interface AnimationSpec {
  frames: number;
  fps: number;
  loop: boolean;
}

/**
 * Exact frame counts & FPS matching the technical specification:
 * - IDLE: 4 frames @ 4 FPS (4 directions -> 16 frames)
 * - WALKING: 6 frames @ 8 FPS (4 directions -> 24 frames)
 * - RUNNING: 6 frames @ 12 FPS (4 directions -> 24 frames)
 * - Special animations: 4 or 6 frames @ 6-8 FPS
 */
export const ANIMATION_SPECS: Record<CharacterAnimState, AnimationSpec> = {
  IDLE: { frames: 4, fps: 4, loop: true },
  WALKING: { frames: 6, fps: 8, loop: true },
  RUNNING: { frames: 6, fps: 12, loop: true },
  SITTING: { frames: 6, fps: 6, loop: true },
  TYPING: { frames: 6, fps: 8, loop: true },
  SLEEPING: { frames: 4, fps: 4, loop: true },
  READING: { frames: 6, fps: 6, loop: true },
  COOKING: { frames: 6, fps: 7, loop: true },
  DRINKING: { frames: 6, fps: 6, loop: true },
  WATERING: { frames: 6, fps: 7, loop: true },
  DOOR_OPENING: { frames: 4, fps: 8, loop: false },
  CELEBRATING: { frames: 6, fps: 8, loop: true },
  INTERACTING: { frames: 4, fps: 7, loop: false },
  // Dedicated Home Gym & City Gym fitness animations
  TREADMILL_WALK: { frames: 6, fps: 8, loop: true },
  TREADMILL_RUN: { frames: 6, fps: 12, loop: true },
  CYCLING: { frames: 6, fps: 10, loop: true },
  ROWING: { frames: 6, fps: 8, loop: true },
  LIFTING: { frames: 6, fps: 7, loop: true },
  SHOULDER_PRESS: { frames: 6, fps: 7, loop: true },
  BENCH_PRESS: { frames: 6, fps: 7, loop: true },
  LAT_PULLDOWN: { frames: 6, fps: 7, loop: true },
  CABLE_EXERCISE: { frames: 6, fps: 8, loop: true },
  SQUATTING: { frames: 6, fps: 7, loop: true },
  LUNGING: { frames: 6, fps: 7, loop: true },
  YOGA: { frames: 6, fps: 5, loop: true },
  STRETCHING: { frames: 6, fps: 5, loop: true },
  SKIPPING_ROPE: { frames: 6, fps: 10, loop: true },
  PLANKING: { frames: 4, fps: 4, loop: true },
  RESTING: { frames: 4, fps: 4, loop: true },
  HYDRATING: { frames: 6, fps: 6, loop: true },
  CHECKING_STATS: { frames: 4, fps: 5, loop: true },
  CHOPPING: { frames: 6, fps: 8, loop: true },
  WASHING: { frames: 6, fps: 7, loop: true },
  MIXING: { frames: 6, fps: 8, loop: true },
  SERVING: { frames: 4, fps: 6, loop: true },
  EATING: { frames: 6, fps: 6, loop: true },
  CLEANING: { frames: 6, fps: 7, loop: true },
  CHANGING_SHOES: { frames: 6, fps: 7, loop: true },
  USING_PHONE: { frames: 4, fps: 5, loop: true },
  BENDING_PICKUP: { frames: 4, fps: 7, loop: false },
  CARRYING_STOOL: { frames: 6, fps: 8, loop: true },
  CLIMBING_STOOL: { frames: 4, fps: 7, loop: true },
  REACHING_CUPBOARD: { frames: 4, fps: 6, loop: true },
  FRYING: { frames: 6, fps: 8, loop: true },
  BAKING: { frames: 4, fps: 6, loop: true },
  APPLYING_MAKEUP: { frames: 6, fps: 6, loop: true },
  APPLYING_SKINCARE: { frames: 6, fps: 6, loop: true },
  DYSON_STYLING: { frames: 6, fps: 8, loop: true },
  BRUSHING_HAIR: { frames: 6, fps: 7, loop: true },
  SPRAYING_PERFUME: { frames: 4, fps: 6, loop: true },
  MANICURE: { frames: 6, fps: 6, loop: true },
  FOLDING_LAUNDRY: { frames: 6, fps: 6, loop: true },
  IRONING: { frames: 6, fps: 7, loop: true },
  SEWING: { frames: 6, fps: 7, loop: true },
  RECLINING: { frames: 4, fps: 4, loop: true },
  EATING_POPCORN: { frames: 6, fps: 6, loop: true },
  USING_REMOTE: { frames: 4, fps: 6, loop: false },
  HOLDING_COFFEE: { frames: 6, fps: 8, loop: true },
  CARRYING_BAGS: { frames: 6, fps: 8, loop: true },
  BROWSING_SHOP: { frames: 4, fps: 5, loop: true },
  TAKING_PHOTO: { frames: 4, fps: 6, loop: false },
};

/**
 * Maps apartment character pose + sprint/special triggers to the formal state machine.
 */
export function resolveCharacterAnimState(
  pose: CharacterPose,
  isRunning: boolean,
  overrideState?: CharacterAnimState | null
): CharacterAnimState {
  if (overrideState) return overrideState;
  switch (pose) {
    case 'walking':
      return isRunning ? 'RUNNING' : 'WALKING';
    case 'sitting':
    case 'relaxing':
      return 'SITTING';
    case 'coding':
      return 'TYPING';
    case 'sleeping':
      return 'SLEEPING';
    case 'reading':
      return 'READING';
    case 'cooking':
      return 'COOKING';
    case 'watering':
      return 'WATERING';
    default:
      return 'IDLE';
  }
}

export function normalizeDirection(facing: CharacterFacing): CharacterDirection {
  if (facing === 'left' || facing === 'right' || facing === 'back') return facing;
  return 'front';
}

/**
 * Stateful frame-stepper that avoids resetting the animation when state stays identical
 * and drives natural random blinking during idle/sitting poses.
 */
export class CharacterAnimationController {
  private currentState: CharacterAnimState = 'IDLE';
  private frameIndex = 0;
  private accumulatorMs = 0;
  private blinkTimerMs = 2600;
  private blinkRemainingMs = 0;

  public update(dtMs: number, nextState: CharacterAnimState): { frame: number; blinking: boolean } {
    if (nextState !== this.currentState) {
      this.currentState = nextState;
      this.frameIndex = 0;
      this.accumulatorMs = 0;
    }

    const spec = ANIMATION_SPECS[this.currentState];
    const frameDuration = 1000 / spec.fps;
    this.accumulatorMs += dtMs;

    while (this.accumulatorMs >= frameDuration) {
      this.accumulatorMs -= frameDuration;
      if (spec.loop) {
        this.frameIndex = (this.frameIndex + 1) % spec.frames;
      } else {
        this.frameIndex = Math.min(spec.frames - 1, this.frameIndex + 1);
      }
    }

    // Natural randomized blink every 2.8s - 5.4s
    if (this.blinkRemainingMs > 0) {
      this.blinkRemainingMs = Math.max(0, this.blinkRemainingMs - dtMs);
    } else {
      this.blinkTimerMs -= dtMs;
      if (this.blinkTimerMs <= 0) {
        this.blinkRemainingMs = 155;
        this.blinkTimerMs = 2800 + Math.random() * 2600;
      }
    }

    return {
      frame: this.frameIndex,
      blinking: this.blinkRemainingMs > 0,
    };
  }
}

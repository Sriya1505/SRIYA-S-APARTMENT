import { CharacterAnimState, CharacterDirection } from '../../character/characterTypes';

export interface ExerciseAnimationResolution {
  animState: CharacterAnimState;
  direction: CharacterDirection;
  motionLabel: string;
  metValue: number;
}

export const EXERCISE_ANIMATION_MAP: Record<string, ExerciseAnimationResolution> = {
  // Cardio animations
  'treadmill-walk': {
    animState: 'TREADMILL_WALK',
    direction: 'right',
    motionLabel: 'Brisk Incline Walking',
    metValue: 4.3,
  },
  'treadmill-run': {
    animState: 'TREADMILL_RUN',
    direction: 'right',
    motionLabel: 'Treadmill Running',
    metValue: 8.5,
  },
  'walking-pad': {
    animState: 'TREADMILL_WALK',
    direction: 'right',
    motionLabel: 'Steady Walking Pad Stride',
    metValue: 3.5,
  },
  'stationary-bike': {
    animState: 'CYCLING',
    direction: 'right',
    motionLabel: 'Stationary Cycling',
    metValue: 6.2,
  },
  'spin-bike': {
    animState: 'CYCLING',
    direction: 'right',
    motionLabel: 'High-Cadence Studio Spin',
    metValue: 8.2,
  },
  'elliptical': {
    animState: 'TREADMILL_RUN',
    direction: 'right',
    motionLabel: 'Elliptical Cross-Training',
    metValue: 6.5,
  },
  'rowing': {
    animState: 'ROWING',
    direction: 'right',
    motionLabel: 'Ergometer Rowing Strokes',
    metValue: 7.4,
  },
  'stair-climber': {
    animState: 'TREADMILL_RUN',
    direction: 'back',
    motionLabel: 'Stair Climber Stepping',
    metValue: 7.8,
  },
  'jump-rope': {
    animState: 'SKIPPING_ROPE',
    direction: 'front',
    motionLabel: 'Skipping Rope Hops',
    metValue: 9.2,
  },

  // Strength animations
  'dumbbell-curl': {
    animState: 'LIFTING',
    direction: 'front',
    motionLabel: 'Dumbbell Bicep Curls',
    metValue: 4.2,
  },
  'shoulder-press': {
    animState: 'SHOULDER_PRESS',
    direction: 'front',
    motionLabel: 'Overhead Shoulder Press',
    metValue: 4.8,
  },
  'squat': {
    animState: 'SQUATTING',
    direction: 'front',
    motionLabel: 'Barbell / Machine Squats',
    metValue: 5.5,
  },
  'lunge': {
    animState: 'LUNGING',
    direction: 'front',
    motionLabel: 'Lunges & Lower-Body Isolation',
    metValue: 5.0,
  },
  'bench-press': {
    animState: 'BENCH_PRESS',
    direction: 'front',
    motionLabel: 'Bench & Chest Pressing',
    metValue: 5.0,
  },
  'lat-pulldown': {
    animState: 'LAT_PULLDOWN',
    direction: 'front',
    motionLabel: 'Lat Pulldown / Pull-Ups',
    metValue: 4.9,
  },
  'cable-row': {
    animState: 'ROWING',
    direction: 'right',
    motionLabel: 'Seated Cable Rowing',
    metValue: 4.8,
  },
  'cable-crossover': {
    animState: 'CABLE_EXERCISE',
    direction: 'front',
    motionLabel: 'Cable Crossover & Flyes',
    metValue: 4.6,
  },
  'hip-thrust': {
    animState: 'SQUATTING',
    direction: 'front',
    motionLabel: 'Glute Hip Thrusts',
    metValue: 5.2,
  },

  // Functional animations
  'kettlebell': {
    animState: 'LIFTING',
    direction: 'front',
    motionLabel: 'Kettlebell Swings & Presses',
    metValue: 6.8,
  },
  'resistance-bands': {
    animState: 'CABLE_EXERCISE',
    direction: 'front',
    motionLabel: 'Resistance Band Pulls',
    metValue: 4.0,
  },
  'medicine-ball': {
    animState: 'SHOULDER_PRESS',
    direction: 'front',
    motionLabel: 'Medicine Ball Slams & Throws',
    metValue: 6.4,
  },
  'battle-ropes': {
    animState: 'CABLE_EXERCISE',
    direction: 'front',
    motionLabel: 'Alternating Battle Rope Waves',
    metValue: 8.6,
  },
  'plyo-box': {
    animState: 'SKIPPING_ROPE',
    direction: 'front',
    motionLabel: 'Plyometric Box Jumps',
    metValue: 7.5,
  },
  'trx': {
    animState: 'ROWING',
    direction: 'right',
    motionLabel: 'TRX Suspension Rows',
    metValue: 5.4,
  },
  'pullup-bar': {
    animState: 'LAT_PULLDOWN',
    direction: 'front',
    motionLabel: 'Pull-Up Bar Training',
    metValue: 6.0,
  },
  'planking': {
    animState: 'PLANKING',
    direction: 'front',
    motionLabel: 'Core Planks & Floor Work',
    metValue: 4.0,
  },

  // Yoga & Recovery animations
  'yoga': {
    animState: 'YOGA',
    direction: 'front',
    motionLabel: 'Yoga Flow & Balance Poses',
    metValue: 3.0,
  },
  'stretching': {
    animState: 'STRETCHING',
    direction: 'front',
    motionLabel: 'Mobility & Recovery Stretching',
    metValue: 2.5,
  },
  'meditation': {
    animState: 'YOGA',
    direction: 'front',
    motionLabel: 'Mindful Breathwork & Meditation',
    metValue: 1.5,
  },
  'recovery': {
    animState: 'RESTING',
    direction: 'front',
    motionLabel: 'Post-Workout Recovery Lounge',
    metValue: 1.4,
  },
};

/**
 * Resolves the exact CharacterAnimState for an active workout, dynamically switching
 * treadmill walking vs. running based on live speed when applicable.
 */
export function resolveExerciseAnimation(
  animKey: string,
  options?: { speedKmh?: number; status?: 'ready' | 'active' | 'paused' | 'resting' }
): ExerciseAnimationResolution {
  const status = options?.status ?? 'active';
  const base = EXERCISE_ANIMATION_MAP[animKey] ?? {
    animState: 'LIFTING' as CharacterAnimState,
    direction: 'front' as CharacterDirection,
    motionLabel: 'Gym Training',
    metValue: 4.5,
  };

  if (status === 'resting' || status === 'paused') {
    return {
      ...base,
      animState: 'RESTING',
      motionLabel: status === 'resting' ? 'Resting Between Sets' : 'Workout Paused',
    };
  }
  if (status === 'ready') {
    return {
      ...base,
      animState: 'IDLE',
      motionLabel: 'Ready at Station',
    };
  }

  // Dynamic speed switching for treadmill walking vs running
  if (animKey === 'treadmill-walk' || animKey === 'treadmill-run') {
    const speed = options?.speedKmh ?? (animKey === 'treadmill-run' ? 8 : 4.5);
    if (speed <= 5.5) {
      return EXERCISE_ANIMATION_MAP['treadmill-walk'];
    }
    return EXERCISE_ANIMATION_MAP['treadmill-run'];
  }

  return base;
}

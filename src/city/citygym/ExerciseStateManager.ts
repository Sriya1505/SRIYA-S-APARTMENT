import { CityGymSessionRecord, CityGymPersistedState, recordCompletedWorkout } from './WorkoutController';

export type ExerciseLifecycleState =
  | 'idle'
  | 'approaching'
  | 'mounting'
  | 'preparing'
  | 'active'
  | 'resting'
  | 'completed'
  | 'dismounting';

export type DynamicRigKind =
  // Cardio (6)
  | 'treadmill'
  | 'bike'
  | 'elliptical'
  | 'rowing'
  | 'stair-climber'
  | 'jump-rope'
  // Dumbbells (7)
  | 'dumbbell-curl'
  | 'dumbbell-shoulder-press'
  | 'lateral-raise'
  | 'front-raise'
  | 'dumbbell-squat'
  | 'dumbbell-lunge'
  | 'tricep-extension'
  // Barbells & Machines (12)
  | 'barbell-squat'
  | 'bench-press'
  | 'smith-machine'
  | 'chest-press'
  | 'lat-pulldown'
  | 'seated-cable-row'
  | 'leg-press'
  | 'leg-extension'
  | 'leg-curl'
  | 'machine-shoulder-press'
  | 'pec-deck'
  | 'cable-curl'
  | 'cable-tricep'
  | 'cable-face-pull'
  | 'cable-fly'
  // Floor & Functional (14)
  | 'push-ups'
  | 'sit-ups'
  | 'crunches'
  | 'planks'
  | 'bodyweight-squats'
  | 'bodyweight-lunges'
  | 'jumping-jacks'
  | 'mountain-climbers'
  | 'burpees'
  | 'glute-bridges'
  | 'donkey-kicks'
  | 'leg-raises'
  | 'russian-twists'
  | 'yoga-stretches';

export interface DynamicExerciseConfig {
  rigKind: DynamicRigKind;
  label: string;
  isCardio: boolean;
  isHold?: boolean; // e.g. Planks / Yoga stretches
  repDurationSec: number; // Seconds per full animation rep cycle
  defaultSets: number;
  defaultReps: number;
  defaultRestSec: number;
  defaultWeightKg: number;
  weightStepKg: number;
  equipMovingLabel: string;
}

/**
 * Data-driven configuration mapping exercise names/keys to real kinematic rigs,
 * rep durations, default sets/reps, and moving equipment labels.
 */
export const DYNAMIC_EXERCISE_CONFIGS: Record<DynamicRigKind, DynamicExerciseConfig> = {
  // CARDIO
  treadmill: { rigKind: 'treadmill', label: 'Treadmill Run / Walk', isCardio: true, repDurationSec: 0.72, defaultSets: 1, defaultReps: 1, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Motorized Belt & Incline Deck' },
  bike: { rigKind: 'bike', label: 'Stationary / Spin Cycling', isCardio: true, repDurationSec: 0.7, defaultSets: 1, defaultReps: 1, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Rotating Pedals & Flywheel' },
  elliptical: { rigKind: 'elliptical', label: 'Elliptical Stride', isCardio: true, repDurationSec: 0.85, defaultSets: 1, defaultReps: 1, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Synced Handles & Elliptical Tracks' },
  rowing: { rigKind: 'rowing', label: 'Ergometer Rowing', isCardio: true, repDurationSec: 1.55, defaultSets: 1, defaultReps: 25, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Sliding Seat & Rowing Cable' },
  'stair-climber': { rigKind: 'stair-climber', label: 'Stair Climber', isCardio: true, repDurationSec: 0.8, defaultSets: 1, defaultReps: 40, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Moving Revolving Stairs' },
  'jump-rope': { rigKind: 'jump-rope', label: 'Skipping Rope', isCardio: true, repDurationSec: 0.62, defaultSets: 1, defaultReps: 50, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Rotating Pastel Skipping Rope' },

  // DUMBBELLS (All 7)
  'dumbbell-curl': { rigKind: 'dumbbell-curl', label: 'Bicep Curls', isCardio: false, repDurationSec: 1.45, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 3, weightStepKg: 1, equipMovingLabel: 'Dumbbells Picked From Rack' },
  'dumbbell-shoulder-press': { rigKind: 'dumbbell-shoulder-press', label: 'Dumbbell Shoulder Press', isCardio: false, repDurationSec: 1.6, defaultSets: 3, defaultReps: 10, defaultRestSec: 45, defaultWeightKg: 4, weightStepKg: 1, equipMovingLabel: 'Overhead Dumbbells' },
  'lateral-raise': { rigKind: 'lateral-raise', label: 'Lateral Raises', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 3, weightStepKg: 1, equipMovingLabel: 'Side-Raise Dumbbells' },
  'front-raise': { rigKind: 'front-raise', label: 'Front Raises', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 3, weightStepKg: 1, equipMovingLabel: 'Front-Raise Dumbbells' },
  'dumbbell-squat': { rigKind: 'dumbbell-squat', label: 'Dumbbell Squats', isCardio: false, repDurationSec: 1.75, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 5, weightStepKg: 1, equipMovingLabel: 'Weighted Squat Dumbbells' },
  'dumbbell-lunge': { rigKind: 'dumbbell-lunge', label: 'Dumbbell Lunges', isCardio: false, repDurationSec: 1.7, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 4, weightStepKg: 1, equipMovingLabel: 'Walking Lunge Dumbbells' },
  'tricep-extension': { rigKind: 'tricep-extension', label: 'Overhead Tricep Extensions', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 4, weightStepKg: 1, equipMovingLabel: 'Overhead Tricep Dumbbell' },

  // BARBELLS & STRENGTH MACHINES (15)
  'barbell-squat': { rigKind: 'barbell-squat', label: 'Barbell Squat', isCardio: false, repDurationSec: 1.9, defaultSets: 3, defaultReps: 10, defaultRestSec: 60, defaultWeightKg: 30, weightStepKg: 2.5, equipMovingLabel: 'Unracked Barbell & Weight Plates' },
  'bench-press': { rigKind: 'bench-press', label: 'Barbell Bench Press', isCardio: false, repDurationSec: 1.8, defaultSets: 3, defaultReps: 10, defaultRestSec: 60, defaultWeightKg: 25, weightStepKg: 2.5, equipMovingLabel: 'Bench Barbell & Plates' },
  'smith-machine': { rigKind: 'smith-machine', label: 'Smith Machine Press / Squat', isCardio: false, repDurationSec: 1.85, defaultSets: 3, defaultReps: 10, defaultRestSec: 60, defaultWeightKg: 30, weightStepKg: 2.5, equipMovingLabel: 'Guided Vertical Smith Bar' },
  'chest-press': { rigKind: 'chest-press', label: 'Chest Press Machine', isCardio: false, repDurationSec: 1.65, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 20, weightStepKg: 2.5, equipMovingLabel: 'Press Arms & Weight Stack' },
  'lat-pulldown': { rigKind: 'lat-pulldown', label: 'Lat Pulldown', isCardio: false, repDurationSec: 1.7, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 22.5, weightStepKg: 2.5, equipMovingLabel: 'Overhead Bar, Cable & Stack' },
  'seated-cable-row': { rigKind: 'seated-cable-row', label: 'Seated Cable Row', isCardio: false, repDurationSec: 1.65, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 22.5, weightStepKg: 2.5, equipMovingLabel: 'Row Cable & Weight Stack' },
  'leg-press': { rigKind: 'leg-press', label: 'Leg Press Machine', isCardio: false, repDurationSec: 1.85, defaultSets: 3, defaultReps: 12, defaultRestSec: 60, defaultWeightKg: 45, weightStepKg: 5, equipMovingLabel: 'Angled Sled Platform & Plates' },
  'leg-extension': { rigKind: 'leg-extension', label: 'Leg Extension', isCardio: false, repDurationSec: 1.6, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 20, weightStepKg: 2.5, equipMovingLabel: 'Padded Extension Lever & Stack' },
  'leg-curl': { rigKind: 'leg-curl', label: 'Leg Curl', isCardio: false, repDurationSec: 1.6, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 20, weightStepKg: 2.5, equipMovingLabel: 'Padded Curl Lever & Stack' },
  'machine-shoulder-press': { rigKind: 'machine-shoulder-press', label: 'Machine Shoulder Press', isCardio: false, repDurationSec: 1.65, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 17.5, weightStepKg: 2.5, equipMovingLabel: 'Vertical Press Arms & Stack' },
  'pec-deck': { rigKind: 'pec-deck', label: 'Pec Deck Fly', isCardio: false, repDurationSec: 1.65, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 17.5, weightStepKg: 2.5, equipMovingLabel: 'Butterfly Arms & Weight Stack' },
  'cable-curl': { rigKind: 'cable-curl', label: 'Cable Bicep Curls', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 12.5, weightStepKg: 2.5, equipMovingLabel: 'Low Pulley Cable & Stack' },
  'cable-tricep': { rigKind: 'cable-tricep', label: 'Cable Tricep Pushdowns', isCardio: false, repDurationSec: 1.45, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 12.5, weightStepKg: 2.5, equipMovingLabel: 'High Pulley Rope & Stack' },
  'cable-face-pull': { rigKind: 'cable-face-pull', label: 'Cable Face Pulls', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 15, defaultRestSec: 45, defaultWeightKg: 10, weightStepKg: 2.5, equipMovingLabel: 'Mid Pulley Cable & Stack' },
  'cable-fly': { rigKind: 'cable-fly', label: 'Cable Crossover Fly', isCardio: false, repDurationSec: 1.65, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 12.5, weightStepKg: 2.5, equipMovingLabel: 'Dual Crossover Cables & Stacks' },

  // FLOOR & FUNCTIONAL (All 14)
  'push-ups': { rigKind: 'push-ups', label: 'Push-Ups', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  'sit-ups': { rigKind: 'sit-ups', label: 'Sit-Ups', isCardio: false, repDurationSec: 1.55, defaultSets: 3, defaultReps: 15, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  crunches: { rigKind: 'crunches', label: 'Ab Crunches', isCardio: false, repDurationSec: 1.35, defaultSets: 3, defaultReps: 15, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  planks: { rigKind: 'planks', label: 'Core Plank Hold', isCardio: false, isHold: true, repDurationSec: 1.0, defaultSets: 3, defaultReps: 30, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Isometric Hold (seconds)' },
  'bodyweight-squats': { rigKind: 'bodyweight-squats', label: 'Bodyweight Squats', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 15, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  'bodyweight-lunges': { rigKind: 'bodyweight-lunges', label: 'Alternating Lunges', isCardio: false, repDurationSec: 1.55, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  'jumping-jacks': { rigKind: 'jumping-jacks', label: 'Jumping Jacks', isCardio: true, repDurationSec: 0.72, defaultSets: 3, defaultReps: 25, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Functional Cardio Floor' },
  'mountain-climbers': { rigKind: 'mountain-climbers', label: 'Mountain Climbers', isCardio: true, repDurationSec: 0.65, defaultSets: 3, defaultReps: 24, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  burpees: { rigKind: 'burpees', label: 'Full Burpees', isCardio: true, repDurationSec: 1.9, defaultSets: 3, defaultReps: 10, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Functional Conditioning Floor' },
  'glute-bridges': { rigKind: 'glute-bridges', label: 'Glute Bridges', isCardio: false, repDurationSec: 1.5, defaultSets: 3, defaultReps: 15, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  'donkey-kicks': { rigKind: 'donkey-kicks', label: 'Donkey Kicks', isCardio: false, repDurationSec: 1.35, defaultSets: 3, defaultReps: 15, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  'leg-raises': { rigKind: 'leg-raises', label: 'Supine Leg Raises', isCardio: false, repDurationSec: 1.6, defaultSets: 3, defaultReps: 12, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Pastel Exercise Mat' },
  'russian-twists': { rigKind: 'russian-twists', label: 'Russian Twists', isCardio: false, repDurationSec: 1.1, defaultSets: 3, defaultReps: 20, defaultRestSec: 45, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Core Twist Mat' },
  'yoga-stretches': { rigKind: 'yoga-stretches', label: 'Yoga & Mobility Stretches', isCardio: false, isHold: true, repDurationSec: 2.2, defaultSets: 1, defaultReps: 10, defaultRestSec: 30, defaultWeightKg: 0, weightStepKg: 0, equipMovingLabel: 'Yoga Sanctuary Mat' },
};

/**
 * Resolves any machine ID + exercise name cleanly into its exact articulated DynamicRigKind.
 */
export function resolveDynamicRigKind(machineId: string, exerciseName: string): DynamicRigKind {
  const name = exerciseName.toLowerCase();
  const mid = machineId.toLowerCase();

  // Floor & functional explicit matching first
  if (name.includes('push-up') || name.includes('pushup')) return 'push-ups';
  if (name.includes('sit-up') || name.includes('situp')) return 'sit-ups';
  if (name.includes('crunch')) return 'crunches';
  if (name.includes('plank')) return 'planks';
  if (name.includes('jumping jack')) return 'jumping-jacks';
  if (name.includes('mountain climber')) return 'mountain-climbers';
  if (name.includes('burpee')) return 'burpees';
  if (name.includes('glute bridge') || name.includes('hip thrust')) return 'glute-bridges';
  if (name.includes('donkey kick')) return 'donkey-kicks';
  if (name.includes('leg raise')) return 'leg-raises';
  if (name.includes('russian twist')) return 'russian-twists';
  if (name.includes('yoga') || name.includes('stretch') || name.includes('foam') || name.includes('pilates') || name.includes('medit')) return 'yoga-stretches';

  // Cardio machines
  if (mid.includes('treadmill') || mid.includes('walking-pad')) return 'treadmill';
  if (mid.includes('bike') || name.includes('cycl') || name.includes('spin')) return 'bike';
  if (mid.includes('elliptical') || name.includes('elliptical')) return 'elliptical';
  if (mid.includes('rowing') || (name.includes('row') && mid.includes('cardio'))) return 'rowing';
  if (mid.includes('stair') || name.includes('stair')) return 'stair-climber';
  if (mid.includes('rope') || name.includes('skip') || name.includes('jump rope')) return 'jump-rope';

  // Dumbbells (all 7!)
  if (name.includes('lateral raise')) return 'lateral-raise';
  if (name.includes('front raise')) return 'front-raise';
  if (name.includes('tricep extension') || name.includes('overhead tricep')) return 'tricep-extension';
  if (name.includes('dumbbell squat') || name.includes('goblet squat')) return 'dumbbell-squat';
  if (name.includes('dumbbell lunge')) return 'dumbbell-lunge';
  if (name.includes('dumbbell shoulder') || (mid.includes('dumbbell') && name.includes('shoulder'))) return 'dumbbell-shoulder-press';
  if (name.includes('bicep curl') || name.includes('hammer curl') || (mid.includes('dumbbell') && name.includes('curl'))) return 'dumbbell-curl';

  // Cables
  if (name.includes('cable curl')) return 'cable-curl';
  if (name.includes('tricep pushdown') || name.includes('pushdown')) return 'cable-tricep';
  if (name.includes('face pull')) return 'cable-face-pull';
  if (name.includes('cable fly') || mid.includes('cable-crossover')) return 'cable-fly';

  // Specific strength machines
  if (mid.includes('smith')) return 'smith-machine';
  if (mid.includes('squat-rack') || mid.includes('barbell')) return name.includes('bench') ? 'bench-press' : 'barbell-squat';
  if (mid.includes('bench') && !mid.includes('hip')) return 'bench-press';
  if (mid.includes('chest-press') || name.includes('chest press')) return 'chest-press';
  if (mid.includes('lat-pulldown') || mid.includes('pull-up') || name.includes('pulldown') || name.includes('pull-up')) return 'lat-pulldown';
  if (mid.includes('cable-row') || name.includes('cable row') || name.includes('seated row')) return 'seated-cable-row';
  if (mid.includes('leg-press') || name.includes('leg press')) return 'leg-press';
  if (mid.includes('leg-extension') || name.includes('leg extension')) return 'leg-extension';
  if (mid.includes('leg-curl') || name.includes('leg curl')) return 'leg-curl';
  if (mid.includes('shoulder-press') || name.includes('shoulder press')) return 'machine-shoulder-press';
  if (mid.includes('pec-deck') || name.includes('pec deck')) return 'pec-deck';

  // Bodyweight fallbacks
  if (name.includes('lunge')) return 'bodyweight-lunges';
  if (name.includes('squat')) return 'bodyweight-squats';
  if (name.includes('curl')) return 'dumbbell-curl';
  return 'yoga-stretches';
}

/**
 * RepCounter: synchronized 1-to-1 with real kinematic animation phase (0..1).
 * Increments a rep precisely when the animation passes peak contraction and returns cleanly.
 */
export class RepCounter {
  public currentRep = 0;
  public targetReps = 12;
  public totalReps = 0;
  public cyclePhase = 0; // 0..1 continuous animation phase

  constructor(targetReps = 12) {
    this.targetReps = Math.max(1, targetReps);
  }

  public resetForNewSet(targetReps: number): void {
    this.currentRep = 0;
    this.targetReps = Math.max(1, targetReps);
    this.cyclePhase = 0;
  }

  public advance(dtSec: number, repDurationSec: number, speedMultiplier = 1): { repCompleted: boolean; setReachedTarget: boolean } {
    const step = (dtSec * speedMultiplier) / Math.max(0.35, repDurationSec);
    this.cyclePhase += step;
    if (this.cyclePhase >= 1) {
      this.cyclePhase -= 1;
      this.currentRep += 1;
      this.totalReps += 1;
      return { repCompleted: true, setReachedTarget: this.currentRep >= this.targetReps };
    }
    return { repCompleted: false, setReachedTarget: false };
  }
}

/**
 * SetManager: tracks completed sets vs target sets.
 */
export class SetManager {
  public completedSets = 0;
  public targetSets = 3;

  constructor(targetSets = 3) {
    this.targetSets = Math.max(1, targetSets);
  }

  public completeOneSet(): boolean {
    this.completedSets += 1;
    return this.completedSets >= this.targetSets;
  }
}

/**
 * RestTimer: manages rest countdown between sets.
 */
export class RestTimer {
  public remainingSec = 0;
  public durationSec = 45;

  constructor(durationSec = 45) {
    this.durationSec = Math.max(5, durationSec);
  }

  public start(durationSec?: number): void {
    if (durationSec !== undefined) this.durationSec = Math.max(5, durationSec);
    this.remainingSec = this.durationSec;
  }

  public tick(dtSec: number): boolean {
    this.remainingSec = Math.max(0, this.remainingSec - dtSec);
    return this.remainingSec <= 0;
  }

  public skip(): void {
    this.remainingSec = 0;
  }
}

/**
 * EquipmentPhysics: calculates visible physical motion metrics for machines
 * (belt offset, pedal angle, weight plate count, cable stack displacement, incline angle).
 */
export const EquipmentPhysics = {
  getTreadmillCadenceMultiplier(speedKmh: number): number {
    return Math.max(0.55, Math.min(2.2, speedKmh / 6.5));
  },
  getTreadmillGaitLabel(speedKmh: number): 'Walking' | 'Jogging' | 'Running' {
    if (speedKmh < 5.5) return 'Walking';
    if (speedKmh < 9.5) return 'Jogging';
    return 'Running';
  },
  getWeightPlateCount(weightKg: number): number {
    if (weightKg <= 0) return 0;
    return Math.max(1, Math.min(5, Math.round(weightKg / 12)));
  },
  getCableStackOffsetPx(cyclePhase: number): number {
    const contraction = Math.sin(cyclePhase * Math.PI); // 0 -> 1 -> 0
    return Math.round(contraction * 26);
  },
  getPedalAngleRad(cyclePhase: number): number {
    return cyclePhase * Math.PI * 2;
  },
};

/**
 * EquipmentInteractionManager: tracks live machine occupancy so Sriya and NPCs
 * never occupy the exact same equipment simultaneously.
 */
export class EquipmentInteractionManager {
  private occupiedBy = new Map<string, string>(); // machineId -> occupantId ('sriya' or npc.id)

  public tryOccupy(machineId: string, occupantId: string): boolean {
    const cur = this.occupiedBy.get(machineId);
    if (cur && cur !== occupantId) return false;
    this.occupiedBy.set(machineId, occupantId);
    return true;
  }

  public release(machineId: string, occupantId?: string): void {
    const cur = this.occupiedBy.get(machineId);
    if (!occupantId || cur === occupantId) {
      this.occupiedBy.delete(machineId);
    }
  }

  public getOccupant(machineId: string): string | null {
    return this.occupiedBy.get(machineId) ?? null;
  }
}

/**
 * ExerciseStateManager: governs the 8-state exercise lifecycle cleanly.
 */
export class ExerciseStateManager {
  public state: ExerciseLifecycleState = 'idle';
  public phaseTimerSec = 0;

  public transition(next: ExerciseLifecycleState): void {
    this.state = next;
    this.phaseTimerSec = 0;
  }

  public tick(dtSec: number): void {
    this.phaseTimerSec += dtSec;
  }
}

/**
 * WorkoutHistoryManager: thin clean facade over persistent City Gym workout recording
 * ensuring only genuinely completed sessions enter Workout Dashboard history.
 */
export const WorkoutHistoryManager = {
  record(
    prevState: CityGymPersistedState,
    entry: Omit<CityGymSessionRecord, 'id' | 'dateISO'>
  ) {
    return recordCompletedWorkout(prevState, entry);
  },
};

export function parseTargetRepsNumber(raw: string, fallback = 12): number {
  const m = raw.match(/\d+/);
  if (!m) return fallback;
  const n = Number(m[0]);
  return Number.isFinite(n) && n > 0 ? Math.min(200, n) : fallback;
}

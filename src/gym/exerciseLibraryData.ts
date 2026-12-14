import { CharacterAnimState } from '../character/characterTypes';
import { GymEquipmentId } from './FitnessCharacterAnimations';

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Legs'
  | 'Glutes'
  | 'Core'
  | 'Cardio'
  | 'Full body'
  | 'Stretching';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Glutes',
  'Core',
  'Cardio',
  'Full body',
  'Stretching',
];

export interface ExerciseDefinition {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
  stationId: GymEquipmentId;
  animState: CharacterAnimState;
  instructions: string;
  defaultSets: number;
  defaultReps: string;
  defaultRestSeconds: number;
  isCustom?: boolean;
}

export const BUILTIN_EXERCISES: ExerciseDefinition[] = [
  {
    id: 'ex-bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    equipment: 'Weight Bench & Barbell',
    stationId: 'bench-barbell',
    animState: 'LIFTING',
    instructions: 'Plant feet firmly, lower barbell smoothly to mid-chest, and press upward with control.',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-chest-press',
    name: 'Seated Chest Press',
    muscleGroup: 'Chest',
    equipment: 'Chest Press Machine',
    stationId: 'leg-chest-press',
    animState: 'LIFTING',
    instructions: 'Keep shoulder blades pressed against the pad and extend handles forward without locking elbows.',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-lat-pulldown',
    name: 'Wide-Grip Lat Pulldown',
    muscleGroup: 'Back',
    equipment: 'Lat Pulldown / Cable Machine',
    stationId: 'cable-lat',
    animState: 'LIFTING',
    instructions: 'Pull bar down toward upper chest while squeezing shoulder blades together.',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbells',
    stationId: 'dumbbells',
    animState: 'LIFTING',
    instructions: 'Press pastel dumbbells overhead from ear height with braced core.',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-bicep-curl',
    name: 'Dumbbell Bicep Curls',
    muscleGroup: 'Biceps',
    equipment: 'Dumbbells',
    stationId: 'dumbbells',
    animState: 'LIFTING',
    instructions: 'Keep elbows tucked at your sides and curl weights upward with steady control.',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSeconds: 45,
  },
  {
    id: 'ex-tricep-pushdown',
    name: 'Cable Tricep Pushdown',
    muscleGroup: 'Triceps',
    equipment: 'Cable Machine',
    stationId: 'cable-lat',
    animState: 'LIFTING',
    instructions: 'Lock upper arms near your ribs and extend the cable attachment fully downward.',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSeconds: 45,
  },
  {
    id: 'ex-smith-squat',
    name: 'Smith Machine Squats',
    muscleGroup: 'Legs',
    equipment: 'Smith Machine',
    stationId: 'smith-machine',
    animState: 'SQUATTING',
    instructions: 'Set feet slightly forward, lower hips to parallel, and drive up through heels.',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSeconds: 75,
  },
  {
    id: 'ex-leg-press',
    name: 'Leg Press',
    muscleGroup: 'Legs',
    equipment: 'Leg Press Machine',
    stationId: 'leg-chest-press',
    animState: 'SQUATTING',
    instructions: 'Place feet shoulder-width on sled, bend knees smoothly, and press back up.',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-lunges',
    name: 'Kettlebell Walking Lunges',
    muscleGroup: 'Glutes',
    equipment: 'Kettlebells / Resistance Bands',
    stationId: 'kettlebell',
    animState: 'LUNGING',
    instructions: 'Step forward into a 90-degree knee bend keeping torso tall and glutes engaged.',
    defaultSets: 3,
    defaultReps: '12/leg',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-plank',
    name: 'Forearm Plank Hold',
    muscleGroup: 'Core',
    equipment: 'Yoga Mat',
    stationId: 'yoga-mat',
    animState: 'PLANKING',
    instructions: 'Align shoulders over elbows, brace abdominals, and hold a straight line.',
    defaultSets: 3,
    defaultReps: '45s',
    defaultRestSeconds: 45,
  },
  {
    id: 'ex-treadmill',
    name: 'Treadmill Cardio Run',
    muscleGroup: 'Cardio',
    equipment: 'Treadmill',
    stationId: 'treadmill',
    animState: 'TREADMILL_RUN',
    instructions: 'Maintain relaxed shoulders, brisk cadence, and steady breathing.',
    defaultSets: 1,
    defaultReps: '15 min',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-cycling',
    name: 'Stationary Bike Intervals',
    muscleGroup: 'Cardio',
    equipment: 'Stationary Bicycle',
    stationId: 'bicycle',
    animState: 'CYCLING',
    instructions: 'Alternate 1 minute high cadence with 1 minute smooth recovery pedaling.',
    defaultSets: 1,
    defaultReps: '15 min',
    defaultRestSeconds: 60,
  },
  {
    id: 'ex-elliptical',
    name: 'Elliptical Glide',
    muscleGroup: 'Cardio',
    equipment: 'Elliptical Machine',
    stationId: 'elliptical',
    animState: 'TREADMILL_RUN',
    instructions: 'Push and pull the moving handles smoothly in sync with each stride.',
    defaultSets: 1,
    defaultReps: '12 min',
    defaultRestSeconds: 45,
  },
  {
    id: 'ex-jump-rope',
    name: 'Skipping Rope Conditioning',
    muscleGroup: 'Full body',
    equipment: 'Skipping Rope',
    stationId: 'skipping-rope',
    animState: 'SKIPPING_ROPE',
    instructions: 'Spin rope from wrists and bounce softly on the balls of your feet.',
    defaultSets: 4,
    defaultReps: '60s',
    defaultRestSeconds: 45,
  },
  {
    id: 'ex-yoga-flow',
    name: 'Pastel Morning Yoga Flow',
    muscleGroup: 'Stretching',
    equipment: 'Yoga Mat & Yoga Blocks',
    stationId: 'yoga-mat',
    animState: 'YOGA',
    instructions: 'Flow slowly through balance poses with deep nasal inhales and gentle exhales.',
    defaultSets: 1,
    defaultReps: '10 min',
    defaultRestSeconds: 30,
  },
  {
    id: 'ex-full-stretch',
    name: 'Full-Body Cooldown Stretch',
    muscleGroup: 'Stretching',
    equipment: 'Yoga Mat & Foam Roller',
    stationId: 'yoga-mat',
    animState: 'STRETCHING',
    instructions: 'Reach gently overhead and roll out tight muscles with the pastel foam roller.',
    defaultSets: 1,
    defaultReps: '8 min',
    defaultRestSeconds: 30,
  },
];

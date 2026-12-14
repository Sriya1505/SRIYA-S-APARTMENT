import { CharacterAnimState, CharacterDirection } from '../character/characterTypes';

export type GymEquipmentId =
  | 'treadmill'
  | 'bicycle'
  | 'elliptical'
  | 'skipping-rope'
  | 'yoga-mat'
  | 'dumbbells'
  | 'bench-barbell'
  | 'smith-machine'
  | 'cable-lat'
  | 'leg-chest-press'
  | 'kettlebell'
  | 'water-station'
  | 'digital-display'
  | 'speaker';

export interface GymStationConfig {
  id: GymEquipmentId;
  name: string;
  prompt: string;
  animState: CharacterAnimState;
  defaultExercise: string;
  standX: number;
  standY: number;
  facing: CharacterDirection;
}

/**
 * Maps every interactive Home Gym station to exact character positioning,
 * facing direction, and dedicated fitness pixel-art animation state.
 */
export const GYM_STATIONS: Record<GymEquipmentId, GymStationConfig> = {
  treadmill: {
    id: 'treadmill',
    name: 'Pastel Treadmill',
    prompt: 'Click to start treadmill',
    animState: 'TREADMILL_RUN',
    defaultExercise: 'Treadmill Jog',
    standX: 256,
    standY: 646,
    facing: 'right',
  },
  bicycle: {
    id: 'bicycle',
    name: 'Stationary Bike',
    prompt: 'Click to start cycling',
    animState: 'CYCLING',
    defaultExercise: 'Indoor Cycling',
    standX: 430,
    standY: 652,
    facing: 'right',
  },
  elliptical: {
    id: 'elliptical',
    name: 'Elliptical Trainer',
    prompt: 'Click to use elliptical',
    animState: 'TREADMILL_RUN',
    defaultExercise: 'Elliptical Stride',
    standX: 576,
    standY: 652,
    facing: 'left',
  },
  'skipping-rope': {
    id: 'skipping-rope',
    name: 'Skipping Rope Zone',
    prompt: 'Click to skip rope',
    animState: 'SKIPPING_ROPE',
    defaultExercise: 'Jump Rope Cardio',
    standX: 336,
    standY: 772,
    facing: 'front',
  },
  'yoga-mat': {
    id: 'yoga-mat',
    name: 'Pastel Yoga Mat',
    prompt: 'Click to perform yoga / stretch',
    animState: 'YOGA',
    defaultExercise: 'Sun Salutation Yoga',
    standX: 560,
    standY: 774,
    facing: 'front',
  },
  dumbbells: {
    id: 'dumbbells',
    name: 'Dumbbell Rack',
    prompt: 'Click to lift dumbbells',
    animState: 'LIFTING',
    defaultExercise: 'Dumbbell Bicep Curls',
    standX: 778,
    standY: 656,
    facing: 'front',
  },
  'bench-barbell': {
    id: 'bench-barbell',
    name: 'Weight Bench & Barbell',
    prompt: 'Click to bench press',
    animState: 'LIFTING',
    defaultExercise: 'Barbell Bench Press',
    standX: 938,
    standY: 670,
    facing: 'front',
  },
  'smith-machine': {
    id: 'smith-machine',
    name: 'Smith Machine',
    prompt: 'Click to squat on Smith machine',
    animState: 'SQUATTING',
    defaultExercise: 'Smith Machine Squats',
    standX: 1118,
    standY: 652,
    facing: 'front',
  },
  'cable-lat': {
    id: 'cable-lat',
    name: 'Cable & Lat Pulldown',
    prompt: 'Click to use cable / lat pulldown',
    animState: 'LIFTING',
    defaultExercise: 'Lat Pulldown',
    standX: 1236,
    standY: 656,
    facing: 'front',
  },
  'leg-chest-press': {
    id: 'leg-chest-press',
    name: 'Leg & Chest Press',
    prompt: 'Click to train legs & chest',
    animState: 'LUNGING',
    defaultExercise: 'Walking Lunges / Leg Press',
    standX: 1030,
    standY: 774,
    facing: 'front',
  },
  kettlebell: {
    id: 'kettlebell',
    name: 'Accessories & Kettlebells',
    prompt: 'Click for kettlebells & bands',
    animState: 'SQUATTING',
    defaultExercise: 'Kettlebell Goblet Squats',
    standX: 800,
    standY: 774,
    facing: 'front',
  },
  'water-station': {
    id: 'water-station',
    name: 'Hydration Water Station',
    prompt: 'Click to drink water',
    animState: 'DRINKING',
    defaultExercise: 'Hydration Break',
    standX: 162,
    standY: 724,
    facing: 'left',
  },
  'digital-display': {
    id: 'digital-display',
    name: 'Digital Workout Display',
    prompt: 'Click to open Workout Tracker',
    animState: 'CHECKING_STATS',
    defaultExercise: 'Workout Dashboard',
    standX: 720,
    standY: 650,
    facing: 'back',
  },
  speaker: {
    id: 'speaker',
    name: 'Bluetooth Studio Speaker',
    prompt: 'Click for workout music',
    animState: 'INTERACTING',
    defaultExercise: 'Studio Music',
    standX: 1214,
    standY: 774,
    facing: 'right',
  },
};

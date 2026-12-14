import React from 'react';
import { CharacterDirection } from '../../character/characterTypes';
import { RectCollider } from '../../engine/collisionSystem';
import { MuscleGroup } from '../../gym/exerciseLibraryData';
import { CityGymZoneId, WorkoutMode } from './WorkoutController';

export interface GymExerciseOption {
  name: string;
  animKey: string;
  muscleGroup: MuscleGroup;
  defaultReps: string;
  defaultWeightKg?: number;
  defaultSpeedKmh?: number;
  defaultInclinePct?: number;
  defaultResistance?: number;
  cues: string[];
}

export interface CityGymEquipmentSpec {
  id: string;
  name: string;
  shortLabel: string;
  zone: CityGymZoneId;
  mode: WorkoutMode;
  kind: 'machine' | 'locker' | 'water' | 'reception';
  icon: string;
  x: number;
  y: number;
  w: number;
  h: number;
  collider: RectCollider;
  standPos: { x: number; y: number };
  mountPos: { x: number; y: number; facing: CharacterDirection };
  hasSpeed?: boolean;
  hasIncline?: boolean;
  hasResistance?: boolean;
  hasWeight?: boolean;
  maxWeightKg?: number;
  exerciseOptions: GymExerciseOption[];
}

export const CITY_GYM_WORLD_WIDTH = 3600;
export const CITY_GYM_WORLD_HEIGHT = 900;

export const CITY_GYM_ZONES: {
  id: CityGymZoneId;
  label: string;
  shortLabel: string;
  startX: number;
  endX: number;
  accent: string;
  floorTint: string;
  jumpX: number;
}[] = [
  {
    id: 'reception',
    label: 'Reception, Lockers & Consultation',
    shortLabel: 'Reception',
    startX: 40,
    endX: 548,
    accent: '#C9A66B',
    floorTint: '#F5EFE4',
    jumpX: 280,
  },
  {
    id: 'cardio',
    label: 'Left Side · Cardio Zone',
    shortLabel: 'Cardio (Left)',
    startX: 556,
    endX: 1244,
    accent: '#6E9BC8',
    floorTint: '#2A303C',
    jumpX: 880,
  },
  {
    id: 'functional',
    label: 'Back / Center · Functional Zone',
    shortLabel: 'Functional',
    startX: 1252,
    endX: 1836,
    accent: '#C9A66B',
    floorTint: '#EAE2D4',
    jumpX: 1540,
  },
  {
    id: 'yoga',
    label: 'Recovery & Stretching Studio',
    shortLabel: 'Recovery',
    startX: 1844,
    endX: 2304,
    accent: '#6CA892',
    floorTint: '#E8E3D8',
    jumpX: 2070,
  },
  {
    id: 'strength',
    label: 'Right Side · Strength Training Zone',
    shortLabel: 'Strength (Right)',
    startX: 2312,
    endX: 3576,
    accent: '#C9A66B',
    floorTint: '#262C37',
    jumpX: 2900,
  },
];

function mkMachine(
  cfg: Omit<CityGymEquipmentSpec, 'collider' | 'standPos' | 'mountPos'> & {
    row: 'back' | 'front';
    facing?: CharacterDirection;
    passable?: boolean;
  }
): CityGymEquipmentSpec {
  const cx = Math.round(cfg.x + cfg.w / 2);
  const standY = cfg.row === 'back' ? 632 : 806;
  const mountY = cfg.row === 'back' ? cfg.y + cfg.h - 4 : cfg.y + cfg.h - 10;
  return {
    ...cfg,
    collider: {
      id: `cg-col-${cfg.id}`,
      label: cfg.name,
      x: cfg.x + 4,
      y: cfg.passable ? -999 : cfg.y + Math.round(cfg.h * 0.42),
      w: cfg.w - 8,
      h: cfg.passable ? 0 : Math.round(cfg.h * 0.52),
    },
    standPos: { x: cx, y: standY },
    mountPos: { x: cx, y: mountY, facing: cfg.facing ?? 'front' },
  };
}

export const CITY_GYM_EQUIPMENT: CityGymEquipmentSpec[] = [
  // ==================== ZONE 1: RECEPTION, WATER & LOCKERS ====================
  mkMachine({
    id: 'locker-room',
    name: 'Locker Room & Changing Area',
    shortLabel: 'LOCKERS',
    zone: 'reception',
    mode: 'recovery',
    kind: 'locker',
    icon: '🔐',
    x: 62,
    y: 478,
    w: 196,
    h: 110,
    row: 'back',
    exerciseOptions: [],
  }),
  mkMachine({
    id: 'water-towel-station',
    name: 'Water & Towel Station',
    shortLabel: 'WATER & TOWELS',
    zone: 'reception',
    mode: 'recovery',
    kind: 'water',
    icon: '💧',
    x: 282,
    y: 492,
    w: 118,
    h: 96,
    row: 'back',
    exerciseOptions: [],
  }),
  mkMachine({
    id: 'reception-desk',
    name: 'Reception & Membership Desk',
    shortLabel: 'RECEPTION',
    zone: 'reception',
    mode: 'recovery',
    kind: 'reception',
    icon: '🛎️',
    x: 344,
    y: 692,
    w: 176,
    h: 74,
    row: 'front',
    exerciseOptions: [],
  }),

  // ==================== ZONE 2: CARDIO ZONE (8 ITEMS) ====================
  mkMachine({
    id: 'treadmill',
    name: 'Motorized Treadmill',
    shortLabel: 'TREADMILL',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🏃‍♀️',
    x: 575,
    y: 492,
    w: 140,
    h: 96,
    row: 'back',
    facing: 'right',
    hasSpeed: true,
    hasIncline: true,
    exerciseOptions: [
      {
        name: 'Treadmill Incline Walk',
        animKey: 'treadmill-walk',
        muscleGroup: 'Cardio',
        defaultReps: '15 min',
        defaultSpeedKmh: 5.0,
        defaultInclinePct: 8,
        cues: ['Keep chest tall without gripping rails', 'Land softly mid-foot with steady breath'],
      },
      {
        name: 'Treadmill Tempo Run',
        animKey: 'treadmill-run',
        muscleGroup: 'Cardio',
        defaultReps: '12 min',
        defaultSpeedKmh: 9.2,
        defaultInclinePct: 1,
        cues: ['Relax shoulders and swing arms smoothly', 'Maintain quick cadence'],
      },
      {
        name: 'Hill Sprint Intervals',
        animKey: 'treadmill-run',
        muscleGroup: 'Legs',
        defaultReps: '10 min',
        defaultSpeedKmh: 11.5,
        defaultInclinePct: 5,
        cues: ['Drive knees upward on incline intervals', 'Use pause for recovery walk'],
      },
    ],
  }),
  mkMachine({
    id: 'walking-pad',
    name: 'Walking Pad',
    shortLabel: 'WALKING PAD',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🚶‍♀️',
    x: 745,
    y: 506,
    w: 132,
    h: 82,
    row: 'back',
    facing: 'right',
    hasSpeed: true,
    exerciseOptions: [
      {
        name: 'Steady Zone-2 Walk',
        animKey: 'walking-pad',
        muscleGroup: 'Cardio',
        defaultReps: '20 min',
        defaultSpeedKmh: 4.4,
        cues: ['Keep comfortable conversational pace', 'Engage core lightly while walking'],
      },
      {
        name: 'Power Brisk Walk',
        animKey: 'walking-pad',
        muscleGroup: 'Cardio',
        defaultReps: '15 min',
        defaultSpeedKmh: 5.5,
        cues: ['Pump arms naturally at 90 degrees', 'Roll smoothly from heel to toe'],
      },
    ],
  }),
  mkMachine({
    id: 'stationary-bike',
    name: 'Stationary Exercise Bike',
    shortLabel: 'EXERCISE BIKE',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🚲',
    x: 908,
    y: 492,
    w: 132,
    h: 96,
    row: 'back',
    facing: 'right',
    hasSpeed: true,
    hasResistance: true,
    exerciseOptions: [
      {
        name: 'Endurance Cycling',
        animKey: 'stationary-bike',
        muscleGroup: 'Cardio',
        defaultReps: '15 min',
        defaultSpeedKmh: 18,
        defaultResistance: 4,
        cues: ['Keep slight knee bend at bottom of pedal stroke', 'Relax grip on handlebars'],
      },
      {
        name: 'Hill Climb Resistance Ride',
        animKey: 'stationary-bike',
        muscleGroup: 'Legs',
        defaultReps: '12 min',
        defaultSpeedKmh: 15,
        defaultResistance: 7,
        cues: ['Push smoothly through heels', 'Keep hips steady in saddle'],
      },
    ],
  }),
  mkMachine({
    id: 'spin-bike',
    name: 'Studio Spin Bike',
    shortLabel: 'SPIN BIKE',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🚴‍♀️',
    x: 1072,
    y: 492,
    w: 132,
    h: 96,
    row: 'back',
    facing: 'right',
    hasSpeed: true,
    hasResistance: true,
    exerciseOptions: [
      {
        name: 'Studio Spin Intervals',
        animKey: 'spin-bike',
        muscleGroup: 'Cardio',
        defaultReps: '15 min',
        defaultSpeedKmh: 24,
        defaultResistance: 6,
        cues: ['Match cadence to rhythm', 'Brace core when standing out of saddle'],
      },
      {
        name: 'High-Cadence Sprint Ride',
        animKey: 'spin-bike',
        muscleGroup: 'Legs',
        defaultReps: '10 min',
        defaultSpeedKmh: 28,
        defaultResistance: 5,
        cues: ['Avoid bouncing in saddle', 'Keep smooth circular pedal strokes'],
      },
    ],
  }),
  mkMachine({
    id: 'elliptical',
    name: 'Elliptical Trainer',
    shortLabel: 'ELLIPTICAL',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '⚡',
    x: 575,
    y: 688,
    w: 140,
    h: 82,
    row: 'front',
    facing: 'right',
    hasSpeed: true,
    hasIncline: true,
    hasResistance: true,
    exerciseOptions: [
      {
        name: 'Low-Impact Elliptical Glide',
        animKey: 'elliptical',
        muscleGroup: 'Cardio',
        defaultReps: '15 min',
        defaultSpeedKmh: 8.0,
        defaultInclinePct: 4,
        defaultResistance: 5,
        cues: ['Push and pull handles evenly', 'Keep heels pressed flat on pedals'],
      },
      {
        name: 'Reverse Stride Glute Burn',
        animKey: 'elliptical',
        muscleGroup: 'Glutes',
        defaultReps: '10 min',
        defaultSpeedKmh: 6.5,
        defaultInclinePct: 6,
        defaultResistance: 6,
        cues: ['Sit back slightly into hips', 'Control stride smoothly'],
      },
    ],
  }),
  mkMachine({
    id: 'rowing-machine',
    name: 'Rowing Machine',
    shortLabel: 'ROWER',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🚣‍♀️',
    x: 745,
    y: 694,
    w: 154,
    h: 76,
    row: 'front',
    facing: 'right',
    hasSpeed: true,
    hasResistance: true,
    exerciseOptions: [
      {
        name: 'Ergometer Rowing Intervals',
        animKey: 'rowing',
        muscleGroup: 'Back',
        defaultReps: '10 min',
        defaultSpeedKmh: 12,
        defaultResistance: 6,
        cues: ['Drive with legs first, then lean back and pull handle to lower ribs', 'Recover arms, torso, then knees'],
      },
      {
        name: '2000m Endurance Row',
        animKey: 'rowing',
        muscleGroup: 'Full body',
        defaultReps: '12 min',
        defaultSpeedKmh: 10.5,
        defaultResistance: 5,
        cues: ['Keep chain level and wrists straight', 'Maintain steady 24-26 spm rhythm'],
      },
    ],
  }),
  mkMachine({
    id: 'stair-climber',
    name: 'Stair Climber',
    shortLabel: 'STAIR CLIMBER',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🪜',
    x: 930,
    y: 684,
    w: 128,
    h: 86,
    row: 'front',
    facing: 'back',
    hasSpeed: true,
    hasIncline: true,
    exerciseOptions: [
      {
        name: 'Steady Stair Climb',
        animKey: 'stair-climber',
        muscleGroup: 'Glutes',
        defaultReps: '12 min',
        defaultSpeedKmh: 4.8,
        defaultInclinePct: 12,
        cues: ['Place full foot on each step', 'Keep posture upright with light finger balance'],
      },
      {
        name: 'Skip-a-Step Glute Climb',
        animKey: 'stair-climber',
        muscleGroup: 'Legs',
        defaultReps: '8 min',
        defaultSpeedKmh: 3.8,
        defaultInclinePct: 15,
        cues: ['Push smoothly through glutes', 'Keep slow controlled cadence'],
      },
    ],
  }),
  mkMachine({
    id: 'skipping-ropes',
    name: 'Skipping Ropes Station',
    shortLabel: 'SKIPPING ROPE',
    zone: 'cardio',
    mode: 'cardio',
    kind: 'machine',
    icon: '🪢',
    x: 1090,
    y: 696,
    w: 124,
    h: 72,
    row: 'front',
    facing: 'front',
    passable: true,
    hasSpeed: true,
    exerciseOptions: [
      {
        name: 'Rhythmic Jump Rope',
        animKey: 'jump-rope',
        muscleGroup: 'Cardio',
        defaultReps: '5 min',
        defaultSpeedKmh: 10,
        cues: ['Rotate from wrists with elbows tucked', 'Soft low rebounds on balls of feet'],
      },
      {
        name: 'Double-Under Sprint Rounds',
        animKey: 'jump-rope',
        muscleGroup: 'Full body',
        defaultReps: '3 min',
        defaultSpeedKmh: 13,
        cues: ['Jump slightly higher with faster wrist flick', 'Keep body aligned vertically'],
      },
    ],
  }),

  // ==================== ZONE 3: STRENGTH TRAINING ZONE (17 ITEMS) ====================
  mkMachine({
    id: 'adjustable-dumbbells',
    name: 'Adjustable Dumbbells',
    shortLabel: 'ADJ DUMBBELLS',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🏋️‍♀️',
    x: 2325,
    y: 496,
    w: 118,
    h: 92,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 40,
    exerciseOptions: [
      { name: 'Dumbbell Bicep Curls', animKey: 'dumbbell-curl', muscleGroup: 'Biceps', defaultReps: '12', defaultWeightKg: 3, cues: ['Keep elbows pinned to sides', 'Control the lowering phase'] },
      { name: 'Dumbbell Shoulder Press', animKey: 'shoulder-press', muscleGroup: 'Shoulders', defaultReps: '10', defaultWeightKg: 4, cues: ['Brace core without arching lower back', 'Press smoothly overhead'] },
      { name: 'Lateral Raises', animKey: 'cable-crossover', muscleGroup: 'Shoulders', defaultReps: '12', defaultWeightKg: 3, cues: ['Lead softly with elbows to shoulder height', 'Avoid swinging torso'] },
      { name: 'Front Raises', animKey: 'cable-crossover', muscleGroup: 'Shoulders', defaultReps: '12', defaultWeightKg: 3, cues: ['Raise smoothly to eye level', 'Lower with control'] },
      { name: 'Dumbbell Squats', animKey: 'squat', muscleGroup: 'Legs', defaultReps: '12', defaultWeightKg: 5, cues: ['Hold dumbbells cleanly at sides', 'Keep chest tall through descent'] },
      { name: 'Dumbbell Lunges', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '12', defaultWeightKg: 4, cues: ['Lower back knee gently toward floor', 'Keep front knee tracking over toes'] },
      { name: 'Overhead Tricep Extensions', animKey: 'shoulder-press', muscleGroup: 'Triceps', defaultReps: '12', defaultWeightKg: 4, cues: ['Keep elbows tucked close overhead', 'Extend smoothly to top'] },
    ],
  }),
  mkMachine({
    id: 'dumbbell-rack',
    name: 'Dumbbell Rack (2kg–30kg)',
    shortLabel: 'DUMBBELL RACK',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '💪',
    x: 2460,
    y: 496,
    w: 128,
    h: 92,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 30,
    exerciseOptions: [
      { name: 'Bicep Curls', animKey: 'dumbbell-curl', muscleGroup: 'Biceps', defaultReps: '12', defaultWeightKg: 3, cues: ['Pick up 3 kg dumbbells smoothly', 'Curl to shoulders & lower slowly'] },
      { name: 'Dumbbell Shoulder Press', animKey: 'shoulder-press', muscleGroup: 'Shoulders', defaultReps: '10', defaultWeightKg: 4, cues: ['Press overhead smoothly', 'Return cleanly to shoulder height'] },
      { name: 'Lateral Raises', animKey: 'cable-crossover', muscleGroup: 'Shoulders', defaultReps: '12', defaultWeightKg: 3, cues: ['Lead softly with elbows to shoulder height', 'Avoid swinging torso'] },
      { name: 'Front Raises', animKey: 'cable-crossover', muscleGroup: 'Shoulders', defaultReps: '12', defaultWeightKg: 3, cues: ['Lift smoothly to shoulder height', 'Keep core braced'] },
      { name: 'Dumbbell Squats', animKey: 'squat', muscleGroup: 'Glutes', defaultReps: '12', defaultWeightKg: 5, cues: ['Sit hips back cleanly', 'Drive smoothly up through heels'] },
      { name: 'Dumbbell Lunges', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '12', defaultWeightKg: 4, cues: ['Step forward with upright torso', 'Push evenly back to standing'] },
      { name: 'Overhead Tricep Extensions', animKey: 'shoulder-press', muscleGroup: 'Triceps', defaultReps: '12', defaultWeightKg: 4, cues: ['Keep elbows pointed forward', 'Extend cleanly above head'] },
    ],
  }),
  mkMachine({
    id: 'barbells-plates',
    name: 'Barbells & Weight Plates',
    shortLabel: 'BARBELLS',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🏅',
    x: 2605,
    y: 496,
    w: 122,
    h: 92,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 120,
    exerciseOptions: [
      { name: 'Barbell Romanian Deadlift', animKey: 'squat', muscleGroup: 'Glutes', defaultReps: '10', defaultWeightKg: 30, cues: ['Hinge hips back keeping bar close to shins', 'Maintain neutral spine'] },
      { name: 'Barbell Bicep Curls', animKey: 'dumbbell-curl', muscleGroup: 'Biceps', defaultReps: '10', defaultWeightKg: 15, cues: ['Grip shoulder-width', 'Lower bar slowly with control'] },
      { name: 'Standing Overhead Press', animKey: 'shoulder-press', muscleGroup: 'Shoulders', defaultReps: '8', defaultWeightKg: 20, cues: ['Squeeze glutes and brace core', 'Press straight up past forehead'] },
    ],
  }),
  mkMachine({
    id: 'squat-rack',
    name: 'Olympic Squat Rack',
    shortLabel: 'SQUAT RACK',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🦵',
    x: 2744,
    y: 486,
    w: 126,
    h: 102,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 140,
    exerciseOptions: [
      { name: 'Barbell Back Squats', animKey: 'squat', muscleGroup: 'Legs', defaultReps: '10', defaultWeightKg: 35, cues: ['Set safety pins before starting', 'Drive up through mid-foot'] },
      { name: 'Barbell Front Squats', animKey: 'squat', muscleGroup: 'Legs', defaultReps: '8', defaultWeightKg: 25, cues: ['Keep elbows lifted high', 'Stay upright through descent'] },
      { name: 'Rack Overhead Press', animKey: 'shoulder-press', muscleGroup: 'Shoulders', defaultReps: '8', defaultWeightKg: 20, cues: ['Unrack at collarbone height', 'Lock out softly overhead'] },
    ],
  }),
  mkMachine({
    id: 'smith-machine',
    name: 'Smith Machine',
    shortLabel: 'SMITH MACHINE',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🏛️',
    x: 2886,
    y: 486,
    w: 126,
    h: 102,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 120,
    exerciseOptions: [
      { name: 'Smith Machine Squats', animKey: 'squat', muscleGroup: 'Glutes', defaultReps: '12', defaultWeightKg: 30, cues: ['Place feet slightly forward of bar', 'Rotate wrists cleanly to re-rack'] },
      { name: 'Smith Split Lunges', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '10', defaultWeightKg: 20, cues: ['Drop straight down vertically', 'Push evenly through front heel'] },
      { name: 'Smith Incline Bench Press', animKey: 'bench-press', muscleGroup: 'Chest', defaultReps: '10', defaultWeightKg: 25, cues: ['Lower bar smoothly to upper chest', 'Keep shoulders retracted'] },
    ],
  }),
  mkMachine({
    id: 'lat-pulldown',
    name: 'Lat Pulldown Machine',
    shortLabel: 'LAT PULLDOWN',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '⬇️',
    x: 3028,
    y: 486,
    w: 120,
    h: 102,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 90,
    exerciseOptions: [
      { name: 'Wide-Grip Lat Pulldown', animKey: 'lat-pulldown', muscleGroup: 'Back', defaultReps: '12', defaultWeightKg: 25, cues: ['Pull elbows down toward ribs', 'Avoid swinging backward'] },
      { name: 'Close-Grip Neutral Pulldown', animKey: 'lat-pulldown', muscleGroup: 'Back', defaultReps: '12', defaultWeightKg: 28, cues: ['Keep chest lifted toward bar', 'Squeeze lats cleanly at bottom'] },
    ],
  }),
  mkMachine({
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    shortLabel: 'CABLE ROW',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🧲',
    x: 3164,
    y: 494,
    w: 122,
    h: 94,
    row: 'back',
    facing: 'right',
    hasWeight: true,
    maxWeightKg: 90,
    exerciseOptions: [
      { name: 'Seated Neutral Cable Row', animKey: 'cable-row', muscleGroup: 'Back', defaultReps: '12', defaultWeightKg: 25, cues: ['Keep torso tall and still', 'Squeeze shoulder blades together at waist'] },
      { name: 'Wide-Grip Upper Back Row', animKey: 'cable-row', muscleGroup: 'Back', defaultReps: '12', defaultWeightKg: 22, cues: ['Pull handle toward sternum', 'Control return stretch'] },
    ],
  }),
  mkMachine({
    id: 'cable-crossover',
    name: 'Cable Crossover Machine',
    shortLabel: 'CABLE CROSS',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '⚙️',
    x: 3302,
    y: 484,
    w: 132,
    h: 104,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 70,
    exerciseOptions: [
      { name: 'Cable Bicep Curls', animKey: 'dumbbell-curl', muscleGroup: 'Biceps', defaultReps: '12', defaultWeightKg: 12.5, cues: ['Keep elbows pinned smoothly at sides', 'Watch the weight stack rise cleanly'] },
      { name: 'Cable Tricep Pushdowns', animKey: 'lat-pulldown', muscleGroup: 'Triceps', defaultReps: '14', defaultWeightKg: 15, cues: ['Keep upper arms glued to sides', 'Extend elbows fully'] },
      { name: 'Cable Face Pulls', animKey: 'cable-crossover', muscleGroup: 'Shoulders', defaultReps: '15', defaultWeightKg: 10, cues: ['Pull rope toward forehead with high elbows', 'External rotate at end'] },
      { name: 'Cable Crossover Flyes', animKey: 'cable-crossover', muscleGroup: 'Chest', defaultReps: '14', defaultWeightKg: 12.5, cues: ['Soft bend in elbows throughout arc', 'Bring handles smoothly together'] },
    ],
  }),
  mkMachine({
    id: 'assisted-pullup-dip',
    name: 'Assisted Pull-Up & Dip',
    shortLabel: 'PULL-UP / DIP',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '⬆️',
    x: 3450,
    y: 486,
    w: 112,
    h: 102,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 60,
    exerciseOptions: [
      { name: 'Assisted Wide Pull-Ups', animKey: 'lat-pulldown', muscleGroup: 'Back', defaultReps: '10', defaultWeightKg: 20, cues: ['Select assistance counterbalance weight', 'Pull chin smoothly toward bar'] },
      { name: 'Assisted Tricep Dips', animKey: 'lat-pulldown', muscleGroup: 'Triceps', defaultReps: '10', defaultWeightKg: 20, cues: ['Keep shoulders down away from ears', 'Lower gently to 90 degrees'] },
    ],
  }),

  // Strength Front Row (8 machines)
  mkMachine({
    id: 'workout-bench',
    name: 'Adjustable Workout Bench',
    shortLabel: 'WORKOUT BENCH',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🛋️',
    x: 2330,
    y: 694,
    w: 128,
    h: 74,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 100,
    exerciseOptions: [
      { name: 'Flat Barbell Bench Press', animKey: 'bench-press', muscleGroup: 'Chest', defaultReps: '10', defaultWeightKg: 25, cues: ['Plant feet solidly on floor', 'Lower bar with controlled tempo'] },
      { name: 'Incline Dumbbell Press', animKey: 'bench-press', muscleGroup: 'Chest', defaultReps: '12', defaultWeightKg: 12, cues: ['Keep 30-degree incline', 'Press straight above upper chest'] },
      { name: 'Bulgarian Split Squats', animKey: 'lunge', muscleGroup: 'Glutes', defaultReps: '10', defaultWeightKg: 10, cues: ['Rest back laces on bench', 'Hinge slightly forward for glutes'] },
    ],
  }),
  mkMachine({
    id: 'chest-press',
    name: 'Chest Press Machine',
    shortLabel: 'CHEST PRESS',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '💥',
    x: 2480,
    y: 688,
    w: 122,
    h: 80,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 85,
    exerciseOptions: [
      { name: 'Seated Chest Press', animKey: 'bench-press', muscleGroup: 'Chest', defaultReps: '12', defaultWeightKg: 20, cues: ['Align handles with mid-chest', 'Exhale as you press forward'] },
      { name: 'Single-Arm Chest Press', animKey: 'bench-press', muscleGroup: 'Chest', defaultReps: '10', defaultWeightKg: 12, cues: ['Keep opposite shoulder pressed to pad', 'Move smoothly without twisting'] },
    ],
  }),
  mkMachine({
    id: 'pec-deck',
    name: 'Pec Deck Machine',
    shortLabel: 'PEC DECK',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🦋',
    x: 2624,
    y: 688,
    w: 122,
    h: 80,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 70,
    exerciseOptions: [
      { name: 'Pec Deck Butterfly Fly', animKey: 'cable-crossover', muscleGroup: 'Chest', defaultReps: '14', defaultWeightKg: 18, cues: ['Keep back flush against pad', 'Squeeze smoothly at center'] },
      { name: 'Rear Delt Reverse Fly', animKey: 'cable-crossover', muscleGroup: 'Shoulders', defaultReps: '15', defaultWeightKg: 12, cues: ['Face pad with chest supported', 'Sweep arms wide to target rear delts'] },
    ],
  }),
  mkMachine({
    id: 'shoulder-press',
    name: 'Shoulder Press Machine',
    shortLabel: 'SHOULDER PRESS',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🌟',
    x: 2768,
    y: 688,
    w: 122,
    h: 80,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 75,
    exerciseOptions: [
      { name: 'Overhead Shoulder Press', animKey: 'shoulder-press', muscleGroup: 'Shoulders', defaultReps: '12', defaultWeightKg: 15, cues: ['Keep head resting lightly on pad', 'Press straight up without shrugging'] },
    ],
  }),
  mkMachine({
    id: 'leg-press',
    name: 'Leg Press Machine',
    shortLabel: 'LEG PRESS',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🦵',
    x: 2912,
    y: 686,
    w: 132,
    h: 82,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 180,
    exerciseOptions: [
      { name: '45° Leg Press', animKey: 'squat', muscleGroup: 'Legs', defaultReps: '12', defaultWeightKg: 60, cues: ['Avoid locking knees at top', 'Keep lower back planted against seat'] },
      { name: 'High-Foot Glute Leg Press', animKey: 'squat', muscleGroup: 'Glutes', defaultReps: '12', defaultWeightKg: 55, cues: ['Position feet higher on sled', 'Push smoothly through heels'] },
    ],
  }),
  mkMachine({
    id: 'leg-extension',
    name: 'Leg Extension Machine',
    shortLabel: 'LEG EXT',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '✨',
    x: 3066,
    y: 688,
    w: 122,
    h: 80,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 80,
    exerciseOptions: [
      { name: 'Seated Quad Leg Extension', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '15', defaultWeightKg: 25, cues: ['Align knee joint with pivot axis', 'Pause 1 second at top'] },
    ],
  }),
  mkMachine({
    id: 'leg-curl',
    name: 'Leg Curl Machine',
    shortLabel: 'LEG CURL',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '💎',
    x: 3210,
    y: 688,
    w: 122,
    h: 80,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 75,
    exerciseOptions: [
      { name: 'Hamstring Leg Curl', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '12', defaultWeightKg: 22, cues: ['Keep hips pressed steadily onto pad', 'Curl smoothly toward glutes'] },
    ],
  }),
  mkMachine({
    id: 'hip-thrust-bench',
    name: 'Hip Thrust Bench',
    shortLabel: 'HIP THRUST',
    zone: 'strength',
    mode: 'strength',
    kind: 'machine',
    icon: '🍑',
    x: 3354,
    y: 694,
    w: 132,
    h: 74,
    row: 'front',
    hasWeight: true,
    maxWeightKg: 140,
    exerciseOptions: [
      { name: 'Barbell Hip Thrusts', animKey: 'hip-thrust', muscleGroup: 'Glutes', defaultReps: '12', defaultWeightKg: 40, cues: ['Rest lower shoulder blades on bench edge', 'Keep chin tucked and shins vertical at top'] },
      { name: 'Single-Leg Glute Bridge', animKey: 'hip-thrust', muscleGroup: 'Glutes', defaultReps: '12', defaultWeightKg: 10, cues: ['Drive through heel', 'Keep pelvis level'] },
    ],
  }),

  // ==================== ZONE 4: FUNCTIONAL TRAINING ZONE (9 ITEMS) ====================
  mkMachine({
    id: 'kettlebells',
    name: 'Kettlebell Rack',
    shortLabel: 'KETTLEBELLS',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '🔔',
    x: 1256,
    y: 500,
    w: 98,
    h: 88,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 32,
    exerciseOptions: [
      { name: 'Kettlebell Swings', animKey: 'kettlebell', muscleGroup: 'Glutes', defaultReps: '15', defaultWeightKg: 12, cues: ['Hinge at hips rather than squatting', 'Snap hips cleanly to float bell'] },
      { name: 'Kettlebell Goblet Squat', animKey: 'squat', muscleGroup: 'Legs', defaultReps: '12', defaultWeightKg: 12, cues: ['Hold horns tight to chest', 'Keep heels grounded'] },
    ],
  }),
  mkMachine({
    id: 'resistance-bands',
    name: 'Resistance Bands Wall',
    shortLabel: 'BANDS',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '🎗️',
    x: 1368,
    y: 496,
    w: 96,
    h: 92,
    row: 'back',
    hasResistance: true,
    exerciseOptions: [
      { name: 'Banded Pull-Aparts', animKey: 'resistance-bands', muscleGroup: 'Shoulders', defaultReps: '18', defaultResistance: 4, cues: ['Pull band straight across chest', 'Keep shoulders relaxed'] },
      { name: 'Banded Lateral Monster Walk', animKey: 'lunge', muscleGroup: 'Glutes', defaultReps: '16', defaultResistance: 5, cues: ['Maintain athletic half-squat', 'Keep tension on band every step'] },
    ],
  }),
  mkMachine({
    id: 'medicine-balls',
    name: 'Medicine Ball Rack',
    shortLabel: 'MED BALLS',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '🏐',
    x: 1478,
    y: 496,
    w: 98,
    h: 92,
    row: 'back',
    hasWeight: true,
    maxWeightKg: 16,
    exerciseOptions: [
      { name: 'Medicine Ball Overhead Slams', animKey: 'medicine-ball', muscleGroup: 'Full body', defaultReps: '12', defaultWeightKg: 6, cues: ['Reach tall overhead then engage core', 'Catch smoothly on bounce'] },
      { name: 'Medicine Ball Russian Twists', animKey: 'planking', muscleGroup: 'Core', defaultReps: '20', defaultWeightKg: 5, cues: ['Rotate ribs smoothly side to side', 'Keep spine long'] },
    ],
  }),
  mkMachine({
    id: 'trx-trainer',
    name: 'TRX Suspension Trainer',
    shortLabel: 'TRX RIG',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '🪝',
    x: 1590,
    y: 488,
    w: 98,
    h: 100,
    row: 'back',
    facing: 'right',
    hasResistance: true,
    exerciseOptions: [
      { name: 'TRX Suspension Rows', animKey: 'trx', muscleGroup: 'Back', defaultReps: '12', defaultResistance: 5, cues: ['Keep body in straight plank line', 'Pull chest cleanly between handles'] },
      { name: 'TRX Suspended Lunges', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '10', defaultResistance: 5, cues: ['Keep front knee aligned', 'Balance through core'] },
    ],
  }),
  mkMachine({
    id: 'pullup-bars',
    name: 'Pull-Up Bar Rig',
    shortLabel: 'PULL-UP BARS',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '🧗‍♀️',
    x: 1702,
    y: 486,
    w: 100,
    h: 102,
    row: 'back',
    exerciseOptions: [
      { name: 'Bodyweight Pull-Ups', animKey: 'pullup-bar', muscleGroup: 'Back', defaultReps: '8', cues: ['Engage lats before bending elbows', 'Lower under full control'] },
      { name: 'Hanging Knee Raises', animKey: 'pullup-bar', muscleGroup: 'Core', defaultReps: '12', cues: ['Avoid swinging torso', 'Curl pelvis slightly at top'] },
    ],
  }),
  mkMachine({
    id: 'battle-ropes',
    name: 'Battle Ropes',
    shortLabel: 'BATTLE ROPES',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '〰️',
    x: 1261,
    y: 696,
    w: 126,
    h: 72,
    row: 'front',
    hasSpeed: true,
    exerciseOptions: [
      { name: 'Alternating Battle Rope Waves', animKey: 'battle-ropes', muscleGroup: 'Full body', defaultReps: '30s', defaultSpeedKmh: 9, cues: ['Drop into athletic quarter squat', 'Drive rapid even waves to anchor'] },
      { name: 'Double Rope Power Slams', animKey: 'battle-ropes', muscleGroup: 'Shoulders', defaultReps: '25s', defaultSpeedKmh: 10, cues: ['Use hips and core together', 'Breathe rhythmically'] },
    ],
  }),
  mkMachine({
    id: 'plyo-boxes',
    name: 'Plyometric Boxes',
    shortLabel: 'PLYO BOXES',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '📦',
    x: 1408,
    y: 692,
    w: 116,
    h: 76,
    row: 'front',
    exerciseOptions: [
      { name: 'Plyometric Box Jumps', animKey: 'plyo-box', muscleGroup: 'Legs', defaultReps: '10', cues: ['Land quietly with soft knees', 'Step down calmly between reps'] },
      { name: 'Alternating Box Step-Ups', animKey: 'lunge', muscleGroup: 'Glutes', defaultReps: '14', cues: ['Drive through top heel', 'Keep knee tracking straight'] },
    ],
  }),
  mkMachine({
    id: 'exercise-mats',
    name: 'Exercise Mats',
    shortLabel: 'EXERCISE MATS',
    zone: 'functional',
    mode: 'functional',
    kind: 'machine',
    icon: '🟦',
    x: 1544,
    y: 698,
    w: 118,
    h: 70,
    row: 'front',
    passable: true,
    exerciseOptions: [
      { name: 'Push-Ups', animKey: 'planking', muscleGroup: 'Chest', defaultReps: '12', cues: ['Keep elbows at 45-degree angle', 'Lower chest smoothly & press up'] },
      { name: 'Sit-Ups', animKey: 'planking', muscleGroup: 'Core', defaultReps: '15', cues: ['Curl torso smoothly up toward knees', 'Control lowering back to mat'] },
      { name: 'Ab Crunches', animKey: 'planking', muscleGroup: 'Core', defaultReps: '15', cues: ['Lift shoulder blades with core brace', 'Exhale at peak contraction'] },
      { name: 'Core Plank Hold', animKey: 'planking', muscleGroup: 'Core', defaultReps: '30', cues: ['Keep hips level in straight line', 'Press forearms steadily into mat'] },
      { name: 'Bodyweight Squats', animKey: 'squat', muscleGroup: 'Legs', defaultReps: '15', cues: ['Keep heels grounded & chest upright', 'Drive smoothly up from bottom'] },
      { name: 'Alternating Lunges', animKey: 'lunge', muscleGroup: 'Legs', defaultReps: '12', cues: ['Keep torso upright', 'Alternate legs with steady balance'] },
      { name: 'Jumping Jacks', animKey: 'jump-rope', muscleGroup: 'Cardio', defaultReps: '25', cues: ['Land lightly on balls of feet', 'Swing arms cleanly overhead'] },
      { name: 'Mountain Climbers', animKey: 'planking', muscleGroup: 'Cardio', defaultReps: '24', cues: ['Drive knees quickly toward chest', 'Keep shoulders stacked over wrists'] },
      { name: 'Full Burpees', animKey: 'squat', muscleGroup: 'Full body', defaultReps: '10', cues: ['Drop into controlled squat thrust', 'Rise smoothly into jump'] },
      { name: 'Glute Bridges', animKey: 'hip-thrust', muscleGroup: 'Glutes', defaultReps: '15', cues: ['Press heels firmly into mat', 'Squeeze glutes cleanly at top'] },
      { name: 'Donkey Kicks', animKey: 'hip-thrust', muscleGroup: 'Glutes', defaultReps: '15', cues: ['Keep core level on hands & knees', 'Drive heel gently upward'] },
      { name: 'Supine Leg Raises', animKey: 'planking', muscleGroup: 'Core', defaultReps: '12', cues: ['Press lower back gently into mat', 'Lower legs smoothly without swinging'] },
      { name: 'Russian Twists', animKey: 'planking', muscleGroup: 'Core', defaultReps: '20', cues: ['Lean torso slightly back with braced abs', 'Rotate shoulders side to side'] },
      { name: 'Yoga & Mobility Stretches', animKey: 'yoga', muscleGroup: 'Stretching', defaultReps: '10', cues: ['Breathe calmly through every stretch', 'Relax neck and shoulders'] },
    ],
  }),
  mkMachine({
    id: 'foam-rollers',
    name: 'Foam Rollers Station',
    shortLabel: 'FOAM ROLLERS',
    zone: 'functional',
    mode: 'recovery',
    kind: 'machine',
    icon: 'Cyl',
    x: 1682,
    y: 698,
    w: 114,
    h: 70,
    row: 'front',
    passable: true,
    exerciseOptions: [
      { name: 'Upper Back & Quad Foam Roll', animKey: 'stretching', muscleGroup: 'Stretching', defaultReps: '6 min', cues: ['Roll slowly over tight muscles', 'Breathe deeply and avoid bony joints'] },
    ],
  }),

  // ==================== ZONE 5: YOGA & RECOVERY ZONE (7 ITEMS) ====================
  mkMachine({
    id: 'yoga-mats',
    name: 'Yoga Mats',
    shortLabel: 'YOGA MATS',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '🧘‍♀️',
    x: 1857,
    y: 506,
    w: 104,
    h: 82,
    row: 'back',
    passable: true,
    exerciseOptions: [
      { name: 'Surya Namaskar Yoga Flow', animKey: 'yoga', muscleGroup: 'Stretching', defaultReps: '10 min', cues: ['Link each movement with steady inhales & exhales', 'Move gently within comfort'] },
      { name: 'Tree Pose & Balance Flow', animKey: 'yoga', muscleGroup: 'Core', defaultReps: '8 min', cues: ['Fix gaze softly on mirror point', 'Root standing foot evenly'] },
    ],
  }),
  mkMachine({
    id: 'yoga-blocks',
    name: 'Yoga Blocks & Straps',
    shortLabel: 'YOGA BLOCKS',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '🧱',
    x: 1974,
    y: 506,
    w: 94,
    h: 82,
    row: 'back',
    exerciseOptions: [
      { name: 'Supported Yoga Mobility', animKey: 'yoga', muscleGroup: 'Stretching', defaultReps: '8 min', cues: ['Use blocks to bring floor closer comfortably', 'Relax shoulders away from ears'] },
    ],
  }),
  mkMachine({
    id: 'pilates-balls',
    name: 'Pilates Stability Balls',
    shortLabel: 'PILATES BALLS',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '🫧',
    x: 2080,
    y: 502,
    w: 96,
    h: 86,
    row: 'back',
    exerciseOptions: [
      { name: 'Pilates Core Rollouts', animKey: 'stretching', muscleGroup: 'Core', defaultReps: '12', cues: ['Engage lower abs smoothly', 'Keep shoulders stable over ball'] },
      { name: 'Stability Ball Glute Bridges', animKey: 'hip-thrust', muscleGroup: 'Glutes', defaultReps: '14', cues: ['Press heels gently into ball', 'Lift hips smoothly with control'] },
    ],
  }),
  mkMachine({
    id: 'massage-roller',
    name: 'Massage Roller Station',
    shortLabel: 'MASSAGE ROLLER',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '💆‍♀️',
    x: 2188,
    y: 502,
    w: 98,
    h: 86,
    row: 'back',
    exerciseOptions: [
      { name: 'Calf & Shoulder Massage Roll', animKey: 'stretching', muscleGroup: 'Stretching', defaultReps: '6 min', cues: ['Use gentle steady pressure', 'Release post-workout tension'] },
    ],
  }),
  mkMachine({
    id: 'stretching-mats',
    name: 'Stretching Mats',
    shortLabel: 'STRETCHING',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '🌸',
    x: 1864,
    y: 696,
    w: 128,
    h: 72,
    row: 'front',
    passable: true,
    exerciseOptions: [
      { name: 'Full-Body Cooldown Stretch', animKey: 'stretching', muscleGroup: 'Stretching', defaultReps: '10 min', cues: ['Hold each stretch gently for 20-30s', 'Exhale deeply to relax tight muscles'] },
      { name: 'Hip Flexor & Hamstring Flow', animKey: 'stretching', muscleGroup: 'Legs', defaultReps: '8 min', cues: ['Avoid bouncing in stretches', 'Keep pelvis neutral'] },
    ],
  }),
  mkMachine({
    id: 'meditation-cushions',
    name: 'Meditation Cushions',
    shortLabel: 'MEDITATION',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '🪷',
    x: 2012,
    y: 696,
    w: 122,
    h: 72,
    row: 'front',
    passable: true,
    exerciseOptions: [
      { name: 'Guided Breath Meditation', animKey: 'meditation', muscleGroup: 'Stretching', defaultReps: '5 min', cues: ['Inhale 4 counts, hold 4, exhale 6', 'Let shoulders drop comfortably'] },
    ],
  }),
  mkMachine({
    id: 'recovery-lounge',
    name: 'Recovery Lounge Area',
    shortLabel: 'RECOVERY AREA',
    zone: 'yoga',
    mode: 'recovery',
    kind: 'machine',
    icon: '✨',
    x: 2152,
    y: 692,
    w: 134,
    h: 76,
    row: 'front',
    exerciseOptions: [
      { name: 'Post-Workout Recovery Rest', animKey: 'recovery', muscleGroup: 'Stretching', defaultReps: '5 min', cues: ['Rehydrate and let heart rate settle', 'Log today’s notes in Workout Dashboard'] },
    ],
  }),
];

export const CITY_GYM_COLLIDERS: RectCollider[] = CITY_GYM_EQUIPMENT.filter(
  (e) => e.collider.h > 0
).map((e) => e.collider);

interface GymEquipmentItemProps {
  item: CityGymEquipmentSpec;
  isNearest: boolean;
  isActive: boolean;
  animTick: number;
  onSelect: (item: CityGymEquipmentSpec) => void;
}

export const GymEquipmentItem: React.FC<GymEquipmentItemProps> = ({
  item,
  isNearest,
  isActive,
  animTick,
  onSelect,
}) => {
  const { id, x, y, w, h } = item;
  const cx = x + w / 2;
  const strokeMain = isActive ? '#FF6FAD' : isNearest ? '#5BA4E6' : '#303B60';
  const strokeW = isActive || isNearest ? 2.4 : 1.7;
  const beltShift = (animTick * 7) % 16;

  const renderGraphic = () => {
    switch (id) {
      case 'locker-room':
        return (
          <g>
            <rect x={x} y={y - 42} width={w} height={h + 42} rx="10" fill="#FFE6F2" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 8} y={y - 34} width={w - 16} height={18} rx="5" fill="#303B60" />
            <text x={cx} y={y - 22} textAnchor="middle" fill="#FF9FCB" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              LOCKERS &amp; CHANGING ROOM
            </text>
            {[0, 1, 2, 3].map((col) => (
              <g key={col}>
                <rect x={x + 12 + col * 44} y={y - 10} width="38" height="82" rx="4" fill={col % 2 === 0 ? '#FFD1E6' : '#D9EEFF'} stroke="#303B60" strokeWidth="1.3" />
                <line x1={x + 18 + col * 44} y1={y - 1} x2={x + 44 + col * 44} y2={y - 1} stroke="#303B60" strokeWidth="1.2" />
                <line x1={x + 18 + col * 44} y1={y + 4} x2={x + 44 + col * 44} y2={y + 4} stroke="#303B60" strokeWidth="1.2" />
                <circle cx={x + 44 + col * 44} cy={y + 34} r="2.2" fill="#303B60" />
              </g>
            ))}
            {/* Locker bench */}
            <rect x={x + 26} y={y + 82} width={w - 52} height="16" rx="4" fill="#FFF8F5" stroke="#8E6DE0" strokeWidth="1.5" />
            <rect x={x + 34} y={y + 98} width="6" height="10" fill="#303B60" />
            <rect x={x + w - 40} y={y + 98} width="6" height="10" fill="#303B60" />
          </g>
        );

      case 'water-towel-station':
        return (
          <g>
            <rect x={x} y={y + 12} width={w} height={h - 12} rx="8" fill="#FFFDF9" stroke={strokeMain} strokeWidth={strokeW} />
            {/* Filtered Water Dispenser */}
            <rect x={x + 12} y={y - 18} width="36" height="32" rx="10" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.5" />
            <rect x={x + 16} y={y - 10} width="28" height="14" rx="4" fill="#EBF6FF" opacity="0.8" />
            <rect x={x + 14} y={y + 14} width="32" height="58" rx="4" fill="#EBF6FF" stroke="#5BA4E6" strokeWidth="1.4" />
            <rect x={x + 25} y={y + 36} width="10" height="6" rx="2" fill="#303B60" />
            {/* Stacked Pastel Towels */}
            <rect x={x + 56} y={y + 24} width="50" height="12" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <rect x={x + 56} y={y + 39} width="50" height="12" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
            <rect x={x + 56} y={y + 54} width="50" height="12" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
          </g>
        );

      case 'reception-desk':
        return (
          <g>
            <rect x={x} y={y + 10} width={w} height={h - 12} rx="12" fill="#FFF8F5" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 8} y={y + 18} width={w - 16} height="16" rx="6" fill="#FF9FCB" />
            <rect x={x + 18} y={y - 4} width="46" height="24" rx="4" fill="#1E254D" stroke="#A8D8FF" strokeWidth="1.5" />
            <rect x={x + 24} y={y + 2} width="34" height="12" rx="2" fill="#75BDF5" opacity="0.85" />
            {/* Desk flower vase & membership cards */}
            <circle cx={x + 140} cy={y + 8} r="10" fill="#FFE6F2" stroke="#FF6FAD" strokeWidth="1.4" />
            <circle cx={x + 136} cy={y + 3} r="4" fill="#FF6FAD" />
            <circle cx={x + 144} cy={y + 3} r="4" fill="#CDBBFF" />
            <text x={cx} y={y + 52} textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              SKYLINE RECEPTION ♡
            </text>
          </g>
        );

      case 'treadmill':
        return (
          <g>
            {/* Base deck & running belt */}
            <rect x={x + 8} y={y + 44} width={w - 16} height="44" rx="8" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 16} y={y + 50} width={w - 32} height="32" rx="4" fill="#303B60" />
            {[0, 1, 2, 3, 4].map((i) => (
              <line
                key={i}
                x1={x + 22 + ((i * 20 + (isActive ? beltShift : 0)) % (w - 44))}
                y1={y + 52}
                x2={x + 22 + ((i * 20 + (isActive ? beltShift : 0)) % (w - 44))}
                y2={y + 80}
                stroke={isActive ? '#FF9FCB' : '#52608C'}
                strokeWidth="2"
              />
            ))}
            {/* Uprights & Digital Console */}
            <rect x={x + w - 34} y={y + 8} width="8" height="44" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            <rect x={x + w - 58} y={y} width="50" height="26" rx="6" fill="#1E254D" stroke="#FF9FCB" strokeWidth="2" />
            <rect x={x + w - 52} y={y + 5} width="38" height="12" rx="3" fill={isActive ? '#58C482' : '#75BDF5'} opacity="0.85" />
            {/* Side handrails */}
            <line x1={x + w - 32} y1={y + 28} x2={x + w - 70} y2={y + 36} stroke="#FF9FCB" strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'walking-pad':
        return (
          <g>
            <rect x={x + 8} y={y + 32} width={w - 16} height="38" rx="10" fill="#FFFDF9" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 16} y={y + 38} width={w - 32} height="26" rx="5" fill="#303B60" />
            {[0, 1, 2, 3].map((i) => (
              <line
                key={i}
                x1={x + 22 + ((i * 22 + (isActive ? beltShift : 0)) % (w - 44))}
                y1={y + 40}
                x2={x + 22 + ((i * 22 + (isActive ? beltShift : 0)) % (w - 44))}
                y2={y + 62}
                stroke={isActive ? '#A8D8FF' : '#586694'}
                strokeWidth="2"
              />
            ))}
            <rect x={x + w - 28} y={y + 42} width="12" height="18" rx="3" fill="#FF9FCB" />
          </g>
        );

      case 'stationary-bike':
      case 'spin-bike': {
        const isSpin = id === 'spin-bike';
        return (
          <g>
            {/* Floor frame */}
            <rect x={x + 16} y={y + 76} width={w - 32} height="10" rx="5" fill="#303B60" />
            {/* Flywheel */}
            <circle cx={x + w - 36} cy={y + 54} r="22" fill={isSpin ? '#FF9FCB' : '#A8D8FF'} stroke={strokeMain} strokeWidth={strokeW} />
            <circle cx={x + w - 36} cy={y + 54} r="9" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.5" />
            <line
              x1={x + w - 36}
              y1={y + 36}
              x2={x + w - 36}
              y2={y + 72}
              stroke="#303B60"
              strokeWidth="2"
              transform={isActive ? `rotate(${animTick * 45} ${x + w - 36} ${y + 54})` : undefined}
            />
            {/* Frame tube + Saddle + Handlebars */}
            <line x1={x + 36} y1={y + 42} x2={x + w - 36} y2={y + 54} stroke={isSpin ? '#1E254D' : '#5BA4E6'} strokeWidth="6" strokeLinecap="round" />
            <line x1={x + 36} y1={y + 34} x2={x + 36} y2={y + 76} stroke="#303B60" strokeWidth="5" />
            <rect x={x + 22} y={y + 28} width="26" height="9" rx="4" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.4" />
            <line x1={x + w - 38} y1={y + 14} x2={x + w - 38} y2={y + 54} stroke="#303B60" strokeWidth="4.5" />
            <rect x={x + w - 52} y={y + 8} width="28" height="10" rx="4" fill="#1E254D" stroke="#FF9FCB" strokeWidth="1.5" />
          </g>
        );
      }

      case 'elliptical':
        return (
          <g>
            <rect x={x + 10} y={y + 58} width={w - 20} height="14" rx="6" fill="#303B60" />
            <ellipse cx={x + 38} cy={y + 54} rx="18" ry="18" fill="#CDBBFF" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 56} y={y + 48} width="46" height="9" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.3" />
            <rect x={x + 62} y={y + 58} width="46" height="9" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.3" />
            <line x1={x + w - 32} y1={y + 6} x2={x + w - 36} y2={y + 62} stroke="#303B60" strokeWidth="5" />
            <line x1={x + w - 44} y1={y + 12} x2={x + w - 52} y2={y + 52} stroke="#FF6FAD" strokeWidth="3.5" strokeLinecap="round" />
            <rect x={x + w - 48} y={y + 2} width="32" height="16" rx="4" fill="#1E254D" stroke="#A8D8FF" strokeWidth="1.5" />
          </g>
        );

      case 'rowing-machine':
        return (
          <g>
            {/* Long aluminum monorail */}
            <rect x={x + 12} y={y + 42} width={w - 44} height="10" rx="4" fill="#CBD5E1" stroke={strokeMain} strokeWidth={strokeW} />
            {/* Sliding seat */}
            <rect x={x + 36 + (isActive ? (animTick % 2 === 0 ? 12 : -6) : 0)} y={y + 34} width="26" height="12" rx="4" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.4" />
            {/* Fan flywheel drum */}
            <circle cx={x + w - 26} cy={y + 40} r="22" fill="#1E254D" stroke="#A8D8FF" strokeWidth="2.5" />
            <circle cx={x + w - 26} cy={y + 40} r="10" fill="#75BDF5" />
            {/* Performance monitor */}
            <rect x={x + w - 44} y={y + 10} width="24" height="14" rx="3" fill="#303B60" stroke="#FF9FCB" strokeWidth="1.4" />
            {/* Support legs */}
            <rect x={x + 16} y={y + 52} width="8" height="16" fill="#303B60" />
            <rect x={x + w - 30} y={y + 58} width="8" height="12" fill="#303B60" />
          </g>
        );

      case 'stair-climber':
        return (
          <g>
            <rect x={x + 16} y={y + 8} width={w - 32} height={h - 14} rx="8" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            {/* Moving staircase steps */}
            {[0, 1, 2, 3].map((s) => (
              <rect
                key={s}
                x={x + 26}
                y={y + 24 + s * 13 + (isActive ? (animTick % 2) * 3 : 0)}
                width={w - 52}
                height="9"
                rx="2"
                fill={s % 2 === 0 ? '#FF9FCB' : '#A8D8FF'}
                stroke="#303B60"
                strokeWidth="1.2"
              />
            ))}
            <rect x={x + 28} y={y + 2} width={w - 56} height="16" rx="4" fill="#303B60" stroke="#CDBBFF" strokeWidth="1.5" />
          </g>
        );

      case 'skipping-ropes':
        return (
          <g>
            <rect x={x + 6} y={y + 12} width={w - 12} height={h - 20} rx="12" fill="#FFE6F2" stroke={strokeMain} strokeWidth={strokeW} />
            <path
              d={`M ${x + 26} ${y + 46} Q ${cx} ${y + 14} ${x + w - 26} ${y + 46}`}
              fill="none"
              stroke="#FF6FAD"
              strokeWidth="3.5"
            />
            <rect x={x + 20} y={y + 42} width="10" height="14" rx="3" fill="#303B60" />
            <rect x={x + w - 30} y={y + 42} width="10" height="14" rx="3" fill="#303B60" />
          </g>
        );

      case 'adjustable-dumbbells':
      case 'dumbbell-rack':
        return (
          <g>
            <rect x={x + 6} y={y + 20} width={w - 12} height={h - 28} rx="8" fill="#FFFDF9" stroke={strokeMain} strokeWidth={strokeW} />
            <line x1={x + 12} y1={y + 44} x2={x + w - 12} y2={y + 44} stroke="#303B60" strokeWidth="3" />
            <line x1={x + 12} y1={y + 68} x2={x + w - 12} y2={y + 68} stroke="#303B60" strokeWidth="3" />
            {[0, 1, 2, 3].map((i) => {
              const dx = x + 22 + i * ((w - 44) / 3);
              return (
                <g key={i}>
                  <rect x={dx - 9} y={y + 33} width="5" height="12" rx="1.5" fill="#FF6FAD" />
                  <rect x={dx - 4} y={y + 38} width="8" height="3" fill="#303B60" />
                  <rect x={dx + 4} y={y + 33} width="5" height="12" rx="1.5" fill="#FF6FAD" />
                  <rect x={dx - 10} y={y + 56} width="6" height="14" rx="2" fill="#8E6DE0" />
                  <rect x={dx - 4} y={y + 61} width="8" height="3" fill="#303B60" />
                  <rect x={dx + 4} y={y + 56} width="6" height="14" rx="2" fill="#8E6DE0" />
                </g>
              );
            })}
          </g>
        );

      case 'barbells-plates':
        return (
          <g>
            <rect x={x + 10} y={y + 16} width={w - 20} height={h - 24} rx="8" fill="#F3EBFF" stroke={strokeMain} strokeWidth={strokeW} />
            {/* Olympic Plates Tree */}
            <circle cx={x + 36} cy={y + 58} r="17" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.6" />
            <circle cx={x + 36} cy={y + 58} r="5" fill="#FFFDF9" />
            <circle cx={x + w - 36} cy={y + 58} r="15" fill="#5BA4E6" stroke="#303B60" strokeWidth="1.6" />
            <circle cx={x + w - 36} cy={y + 58} r="5" fill="#FFFDF9" />
            {/* Loaded Barbell */}
            <line x1={x + 14} y1={y + 30} x2={x + w - 14} y2={y + 30} stroke="#303B60" strokeWidth="4" />
            <rect x={x + 18} y={y + 20} width="7" height="20" rx="2" fill="#8E6DE0" />
            <rect x={x + w - 25} y={y + 20} width="7" height="20" rx="2" fill="#8E6DE0" />
          </g>
        );

      case 'squat-rack':
      case 'smith-machine': {
        const isSmith = id === 'smith-machine';
        return (
          <g>
            {/* Rubber lifting platform */}
            <rect x={x + 6} y={y + 66} width={w - 12} height="28" rx="6" fill="#E6EBF5" stroke={strokeMain} strokeWidth={strokeW} />
            {/* Twin vertical steel uprights */}
            <rect x={x + 18} y={y + 4} width="9" height="82" rx="2" fill={isSmith ? '#FF6FAD' : '#303B60'} />
            <rect x={x + w - 27} y={y + 4} width="9" height="82" rx="2" fill={isSmith ? '#FF6FAD' : '#303B60'} />
            <rect x={x + 16} y={y + 4} width={w - 32} height="8" rx="2" fill="#303B60" />
            {/* Barbell across rack */}
            <line x1={x + 6} y1={y + 36} x2={x + w - 6} y2={y + 36} stroke="#1E254D" strokeWidth="4.5" />
            <rect x={x + 8} y={y + 23} width="8" height="26" rx="2" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <rect x={x + w - 16} y={y + 23} width="8" height="26" rx="2" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
          </g>
        );
      }

      case 'lat-pulldown':
      case 'seated-cable-row':
      case 'assisted-pullup-dip':
        return (
          <g>
            {/* Weight stack tower */}
            <rect x={x + 14} y={y + 8} width="34" height="78" rx="4" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            {[0, 1, 2, 3, 4, 5].map((p) => (
              <rect
                key={p}
                x={x + 19}
                y={y + 18 + p * 9}
                width="24"
                height="6"
                rx="1.5"
                fill={p < 3 ? '#FF9FCB' : '#A8D8FF'}
              />
            ))}
            {/* Overhead beam / Cable + Seat */}
            <line x1={x + 31} y1={y + 10} x2={x + w - 26} y2={y + 10} stroke="#303B60" strokeWidth="5" />
            <line x1={x + w - 34} y1={y + 10} x2={x + w - 34} y2={y + 34} stroke="#A8D8FF" strokeWidth="2.5" />
            <line x1={x + w - 50} y1={y + 34} x2={x + w - 18} y2={y + 34} stroke="#FF6FAD" strokeWidth="4" strokeLinecap="round" />
            <rect x={x + 56} y={y + 56} width={w - 68} height="14" rx="5" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.5" />
            <rect x={x + 68} y={y + 70} width="8" height="18" fill="#303B60" />
          </g>
        );

      case 'cable-crossover':
        return (
          <g>
            <rect x={x + 8} y={y + 6} width="24" height="86" rx="4" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + w - 32} y={y + 6} width="24" height="86" rx="4" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 8} y={y + 6} width={w - 16} height="9" rx="3" fill="#8E6DE0" />
            <line x1={x + 32} y1={y + 24} x2={cx - 10} y2={y + 52} stroke="#FF9FCB" strokeWidth="2.5" />
            <line x1={x + w - 32} y1={y + 24} x2={cx + 10} y2={y + 52} stroke="#A8D8FF" strokeWidth="2.5" />
            <circle cx={cx - 10} cy={y + 52} r="4.5" fill="#FF6FAD" />
            <circle cx={cx + 10} cy={y + 52} r="4.5" fill="#5BA4E6" />
          </g>
        );

      case 'workout-bench':
      case 'hip-thrust-bench':
        return (
          <g>
            <rect x={x + 12} y={y + 22} width={w - 24} height="24" rx="8" fill={id === 'hip-thrust-bench' ? '#FF9FCB' : '#A8D8FF'} stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 22} y={y + 46} width="10" height="18" rx="2" fill="#303B60" />
            <rect x={x + w - 32} y={y + 46} width="10" height="18" rx="2" fill="#303B60" />
            {/* Barbell resting */}
            <line x1={x + 8} y1={y + 14} x2={x + w - 8} y2={y + 14} stroke="#303B60" strokeWidth="4" />
            <circle cx={x + 14} cy={y + 14} r="8" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.3" />
            <circle cx={x + w - 14} cy={y + 14} r="8" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.3" />
          </g>
        );

      case 'chest-press':
      case 'pec-deck':
      case 'shoulder-press':
        return (
          <g>
            <rect x={x + 12} y={y + 10} width="28" height="60" rx="4" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            {[0, 1, 2, 3].map((p) => (
              <rect key={p} x={x + 16} y={y + 18 + p * 10} width="20" height="6" rx="1.5" fill="#CDBBFF" />
            ))}
            {/* Seat + Backrest + Press Arms */}
            <rect x={x + 52} y={y + 22} width="16" height="36" rx="5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.4" />
            <rect x={x + 52} y={y + 52} width="42" height="14" rx="5" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            <line x1={x + 68} y1={y + 32} x2={x + w - 16} y2={id === 'shoulder-press' ? y + 12 : y + 32} stroke="#303B60" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={x + w - 16} cy={id === 'shoulder-press' ? y + 12 : y + 32} r="5.5" fill="#FF6FAD" />
          </g>
        );

      case 'leg-press':
        return (
          <g>
            <rect x={x + 10} y={y + 54} width={w - 20} height="16" rx="5" fill="#303B60" stroke={strokeMain} strokeWidth={strokeW} />
            {/* Angled sled & footplate */}
            <line x1={x + 28} y1={y + 52} x2={x + w - 26} y2={y + 14} stroke="#8E6DE0" strokeWidth="7" strokeLinecap="round" />
            <rect x={x + w - 34} y={y + 6} width="16" height="32" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <rect x={x + 22} y={y + 36} width="34" height="18" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.5" />
            <circle cx={x + w - 38} cy={y + 26} r="9" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.4" />
          </g>
        );

      case 'leg-extension':
      case 'leg-curl':
        return (
          <g>
            <rect x={x + 12} y={y + 12} width="26" height="58" rx="4" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 48} y={y + 38} width="46" height="16" rx="6" fill={id === 'leg-extension' ? '#A8D8FF' : '#CDBBFF'} stroke="#303B60" strokeWidth="1.4" />
            <rect x={x + 48} y={y + 18} width="14" height="24" rx="5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.3" />
            {/* Roller pad */}
            <line x1={x + 90} y1={y + 44} x2={x + w - 16} y2={y + 64} stroke="#303B60" strokeWidth="4" />
            <rect x={x + w - 26} y={y + 58} width="18" height="10" rx="5" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.3" />
          </g>
        );

      case 'kettlebells':
        return (
          <g>
            <rect x={x + 6} y={y + 22} width={w - 12} height={h - 28} rx="8" fill="#FFFDF9" stroke={strokeMain} strokeWidth={strokeW} />
            {[0, 1, 2].map((k) => {
              const kx = x + 24 + k * 25;
              const col = ['#FF6FAD', '#A8D8FF', '#CDBBFF'][k];
              return (
                <g key={k}>
                  <path d={`M ${kx - 6} ${y + 42} A 6 6 0 0 1 ${kx + 6} ${y + 42}`} fill="none" stroke="#303B60" strokeWidth="3" />
                  <circle cx={kx} cy={y + 54} r="10" fill={col} stroke="#303B60" strokeWidth="1.4" />
                </g>
              );
            })}
          </g>
        );

      case 'resistance-bands':
        return (
          <g>
            <rect x={x + 8} y={y + 10} width={w - 16} height={h - 18} rx="8" fill="#FFF8F5" stroke={strokeMain} strokeWidth={strokeW} />
            {['#FF6FAD', '#A8D8FF', '#CDBBFF', '#58C482'].map((col, idx) => (
              <rect key={col} x={x + 18 + idx * 16} y={y + 20} width="10" height="54" rx="5" fill={col} stroke="#303B60" strokeWidth="1.2" />
            ))}
          </g>
        );

      case 'medicine-balls':
        return (
          <g>
            <rect x={x + 8} y={y + 14} width={w - 16} height={h - 22} rx="8" fill="#F3EBFF" stroke={strokeMain} strokeWidth={strokeW} />
            <circle cx={x + 32} cy={y + 38} r="13" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <circle cx={x + 66} cy={y + 38} r="13" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.5" />
            <circle cx={x + 49} cy={y + 62} r="14" fill="#8E6DE0" stroke="#303B60" strokeWidth="1.5" />
          </g>
        );

      case 'trx-trainer':
      case 'pullup-bars':
        return (
          <g>
            <rect x={x + 12} y={y + 6} width="8" height="84" rx="2" fill="#303B60" stroke={strokeMain} strokeWidth="1.4" />
            <rect x={x + w - 20} y={y + 6} width="8" height="84" rx="2" fill="#303B60" stroke={strokeMain} strokeWidth="1.4" />
            <rect x={x + 10} y={y + 6} width={w - 20} height="8" rx="3" fill="#FF6FAD" />
            {id === 'trx-trainer' && (
              <>
                <line x1={cx} y1={y + 14} x2={cx - 18} y2={y + 58} stroke="#FFE082" strokeWidth="3.5" />
                <line x1={cx} y1={y + 14} x2={cx + 18} y2={y + 58} stroke="#FFE082" strokeWidth="3.5" />
                <rect x={cx - 24} y={y + 56} width="12" height="6" rx="2" fill="#303B60" />
                <rect x={cx + 12} y={y + 56} width="12" height="6" rx="2" fill="#303B60" />
              </>
            )}
          </g>
        );

      case 'battle-ropes':
        return (
          <g>
            <rect x={x + 6} y={y + 12} width={w - 12} height={h - 20} rx="10" fill="#1E254D" stroke={strokeMain} strokeWidth={strokeW} />
            <path
              d={`M ${x + 18} ${y + 30} Q ${x + 42} ${y + (isActive && animTick % 2 === 0 ? 18 : 42)} ${x + 66} ${y + 30} T ${x + w - 18} ${y + 30}`}
              fill="none"
              stroke="#FF9FCB"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d={`M ${x + 18} ${y + 46} Q ${x + 42} ${y + (isActive && animTick % 2 === 1 ? 34 : 56)} ${x + 66} ${y + 46} T ${x + w - 18} ${y + 46}`}
              fill="none"
              stroke="#A8D8FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        );

      case 'plyo-boxes':
        return (
          <g>
            <rect x={x + 12} y={y + 26} width="42" height="40" rx="5" fill="#FF9FCB" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 60} y={y + 14} width="44" height="52" rx="5" fill="#A8D8FF" stroke={strokeMain} strokeWidth={strokeW} />
            <text x={x + 33} y={y + 50} textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="8">20&quot;</text>
            <text x={x + 82} y={y + 44} textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="8">24&quot;</text>
          </g>
        );

      case 'exercise-mats':
      case 'stretching-mats':
      case 'yoga-mats':
        return (
          <g>
            <rect
              x={x + 8}
              y={y + 14}
              width={w - 16}
              height={h - 24}
              rx="12"
              fill={id === 'yoga-mats' ? '#FF9FCB' : id === 'stretching-mats' ? '#CDBBFF' : '#A8D8FF'}
              stroke={strokeMain}
              strokeWidth={strokeW}
            />
            <rect x={x + 16} y={y + 20} width={w - 32} height={h - 36} rx="8" fill="#FFFDF9" opacity="0.35" />
          </g>
        );

      case 'foam-rollers':
      case 'massage-roller':
        return (
          <g>
            <rect x={x + 10} y={y + 16} width={w - 20} height={h - 26} rx="10" fill="#E9FFF4" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 22} y={y + 28} width={w - 44} height="16" rx="8" fill="#58C482" stroke="#303B60" strokeWidth="1.4" />
            <rect x={x + 28} y={y + 48} width={w - 56} height="12" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
          </g>
        );

      case 'yoga-blocks':
        return (
          <g>
            <rect x={x + 10} y={y + 18} width={w - 20} height={h - 28} rx="8" fill="#FFF8F5" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 20} y={y + 30} width="24" height="32" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.4" />
            <rect x={x + 50} y={y + 30} width="24" height="32" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.4" />
          </g>
        );

      case 'pilates-balls':
        return (
          <g>
            <circle cx={x + 34} cy={y + 46} r="22" fill="#A8D8FF" stroke={strokeMain} strokeWidth={strokeW} />
            <circle cx={x + 28} cy={y + 38} r="5" fill="#FFFFFF" opacity="0.6" />
            <circle cx={x + 66} cy={y + 52} r="18" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
          </g>
        );

      case 'meditation-cushions':
        return (
          <g>
            <rect x={x + 8} y={y + 12} width={w - 16} height={h - 20} rx="14" fill="#F3EBFF" stroke={strokeMain} strokeWidth={strokeW} />
            <ellipse cx={x + 42} cy={y + 42} rx="20" ry="13" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <ellipse cx={x + 82} cy={y + 42} rx="20" ry="13" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.5" />
          </g>
        );

      case 'recovery-lounge':
        return (
          <g>
            <rect x={x + 8} y={y + 14} width={w - 16} height={h - 22} rx="14" fill="#FFF8F5" stroke={strokeMain} strokeWidth={strokeW} />
            <rect x={x + 16} y={y + 22} width={w - 32} height="22" rx="8" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.5" />
            <rect x={x + 24} y={y + 46} width="32" height="12" rx="6" fill="#CDBBFF" />
            <rect x={x + w - 56} y={y + 46} width="32" height="12" rx="6" fill="#A8D8FF" />
          </g>
        );

      default:
        return (
          <rect x={x} y={y} width={w} height={h} rx="10" fill="#FFE6F2" stroke={strokeMain} strokeWidth={strokeW} />
        );
    }
  };

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item);
      }}
      style={{ cursor: 'pointer' }}
    >
      {/* Active or Nearest highlight aura */}
      {(isActive || isNearest) && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx="14"
          fill={isActive ? '#FF6FAD' : '#5BA4E6'}
          opacity={isActive ? 0.16 : 0.12}
        />
      )}

      {renderGraphic()}

      {/* Clean crisp machine nameplate below equipment */}
      <rect
        x={cx - Math.min(w / 2, 54)}
        y={y + h - 4}
        width={Math.min(w, 108)}
        height="15"
        rx="7"
        fill={isActive ? '#FF6FAD' : '#1E254D'}
        opacity="0.9"
      />
      <text
        x={cx}
        y={y + h + 6.5}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Silkscreen', monospace"
        fontSize="6.4"
      >
        {item.shortLabel}
      </text>

      {/* Contextual Prompt right near the actual nearest machine */}
      {isNearest && !isActive && (
        <g style={{ pointerEvents: 'none' }}>
          <rect
            x={cx - 108}
            y={y - 30}
            width="216"
            height="22"
            rx="11"
            fill="#1E254D"
            stroke="#FF9FCB"
            strokeWidth="1.8"
          />
          <text
            x={cx}
            y={y - 15.5}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Silkscreen', monospace"
            fontSize="7"
          >
            USE {item.shortLabel}
          </text>
        </g>
      )}
    </g>
  );
};

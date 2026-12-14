import { MuscleGroup } from '../../gym/exerciseLibraryData';
import { EXERCISE_ANIMATION_MAP } from './ExerciseAnimationController';

export const CITY_GYM_STORAGE_KEY = 'sriyas-world-city-gym-v1';

export type CityGymZoneId = 'reception' | 'cardio' | 'strength' | 'functional' | 'yoga';
export type WorkoutMode = 'cardio' | 'strength' | 'functional' | 'recovery';

export interface CityGymSessionRecord {
  id: string;
  dateISO: string;
  machineId: string;
  machineName: string;
  zone: CityGymZoneId;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  mode: WorkoutMode;
  durationSeconds: number;
  setsCompleted: number;
  reps: string;
  weightKg: number;
  speedKmh?: number;
  inclinePct?: number;
  resistanceLevel?: number;
  distanceKm?: number;
  estimatedCalories: number;
  notes: string;
}

export interface PersonalRecordEntry {
  exerciseName: string;
  machineName: string;
  maxWeightKg: number;
  maxSets: number;
  bestDistanceKm: number;
  bestDurationSec: number;
  updatedAt: string;
}

export interface WorkoutPlanExerciseItem {
  id: string;
  exerciseName: string;
  machineId: string;
  muscleGroup: MuscleGroup;
  sets: number;
  reps: string;
  weightKg: number;
  restSeconds: number;
}

export interface WorkoutPlanDefinition {
  id: string;
  name: string;
  focus: string;
  description: string;
  isCustom: boolean;
  items: WorkoutPlanExerciseItem[];
}

export interface HydrationEntry {
  id: string;
  dateISO: string;
  amountMl: number;
  label: string;
}

export interface GymLockerGear {
  bottleId: 'pink-hydro' | 'blue-insulated' | 'lavender-glass' | 'mint-shaker';
  bottleColor: string;
  bottleLabel: string;
  bagId: 'pink-duffel' | 'quilted-tote' | 'mini-backpack' | 'lavender-gym-bag';
  bagLabel: string;
  socksStyle: 'white-crew' | 'pink-ankle' | 'lavender-grip' | 'none';
  towelColor: string;
  lockerNumber: number;
}

export interface MachineUserSettings {
  speedKmh: number;
  inclinePct: number;
  resistanceLevel: number;
  weightKg: number;
  targetSets: number;
  targetReps: string;
  restSeconds: number;
}

export interface CityGymPersistedState {
  sessions: CityGymSessionRecord[];
  personalRecords: Record<string, PersonalRecordEntry>;
  customPlans: WorkoutPlanDefinition[];
  hydrationLogs: HydrationEntry[];
  hydrationGoalMl: number;
  lockerGear: GymLockerGear;
  machineSettings: Record<string, MachineUserSettings>;
  checkedInTodayISO: string | null;
}

export const DEFAULT_LOCKER_GEAR: GymLockerGear = {
  bottleId: 'blue-insulated',
  bottleColor: '#75BDF5',
  bottleLabel: 'Baby Blue Insulated Bottle',
  bagId: 'pink-duffel',
  bagLabel: 'Pastel Pink Gym Duffel',
  socksStyle: 'white-crew',
  towelColor: '#FFE6F2',
  lockerNumber: 15,
};

// Strictly EMPTY workout history, PRs, and hydration logs on fresh start!
export const EMPTY_CITY_GYM_STATE: CityGymPersistedState = {
  sessions: [],
  personalRecords: {},
  customPlans: [],
  hydrationLogs: [],
  hydrationGoalMl: 2000,
  lockerGear: DEFAULT_LOCKER_GEAR,
  machineSettings: {},
  checkedInTodayISO: null,
};

export const BUILT_IN_WORKOUT_PLANS: WorkoutPlanDefinition[] = [
  {
    id: 'plan-cardio-glow',
    name: 'Pastel Cardio & Endurance',
    focus: 'Cardio & Stamina',
    description: 'Balanced mix of treadmill incline walk, spin intervals, and rowing.',
    isCustom: false,
    items: [
      { id: 'pc-1', exerciseName: 'Treadmill Incline Walk', machineId: 'treadmill', muscleGroup: 'Cardio', sets: 1, reps: '15 min', weightKg: 0, restSeconds: 30 },
      { id: 'pc-2', exerciseName: 'Studio Spin Cycling', machineId: 'spin-bike', muscleGroup: 'Cardio', sets: 1, reps: '12 min', weightKg: 0, restSeconds: 45 },
      { id: 'pc-3', exerciseName: 'Ergometer Rowing Intervals', machineId: 'rowing-machine', muscleGroup: 'Back', sets: 3, reps: '500m', weightKg: 0, restSeconds: 45 },
      { id: 'pc-4', exerciseName: 'Full-Body Cooldown Stretch', machineId: 'stretching-mats', muscleGroup: 'Stretching', sets: 1, reps: '8 min', weightKg: 0, restSeconds: 20 },
    ],
  },
  {
    id: 'plan-upper-sculpt',
    name: 'Upper Body Sculpt',
    focus: 'Back, Chest, Shoulders & Arms',
    description: 'Machines and dumbbells for balanced upper-body strength.',
    isCustom: false,
    items: [
      { id: 'pu-1', exerciseName: 'Wide-Grip Lat Pulldown', machineId: 'lat-pulldown', muscleGroup: 'Back', sets: 3, reps: '12', weightKg: 25, restSeconds: 60 },
      { id: 'pu-2', exerciseName: 'Seated Chest Press', machineId: 'chest-press', muscleGroup: 'Chest', sets: 3, reps: '12', weightKg: 20, restSeconds: 60 },
      { id: 'pu-3', exerciseName: 'Overhead Shoulder Press', machineId: 'shoulder-press', muscleGroup: 'Shoulders', sets: 3, reps: '10', weightKg: 15, restSeconds: 60 },
      { id: 'pu-4', exerciseName: 'Dumbbell Bicep Curls', machineId: 'adjustable-dumbbells', muscleGroup: 'Biceps', sets: 3, reps: '12', weightKg: 8, restSeconds: 45 },
      { id: 'pu-5', exerciseName: 'Cable Crossover Flyes', machineId: 'cable-crossover', muscleGroup: 'Chest', sets: 3, reps: '14', weightKg: 12, restSeconds: 45 },
    ],
  },
  {
    id: 'plan-lower-glutes',
    name: 'Lower Body & Glutes',
    focus: 'Quads, Hamstrings & Glutes',
    description: 'Squat rack, hip thrusts, leg press, and leg isolation machines.',
    isCustom: false,
    items: [
      { id: 'pl-1', exerciseName: 'Barbell Back Squats', machineId: 'squat-rack', muscleGroup: 'Legs', sets: 4, reps: '10', weightKg: 35, restSeconds: 75 },
      { id: 'pl-2', exerciseName: 'Barbell Hip Thrusts', machineId: 'hip-thrust-bench', muscleGroup: 'Glutes', sets: 4, reps: '12', weightKg: 40, restSeconds: 60 },
      { id: 'pl-3', exerciseName: '45° Leg Press', machineId: 'leg-press', muscleGroup: 'Legs', sets: 3, reps: '12', weightKg: 60, restSeconds: 60 },
      { id: 'pl-4', exerciseName: 'Seated Leg Extension', machineId: 'leg-extension', muscleGroup: 'Legs', sets: 3, reps: '15', weightKg: 25, restSeconds: 45 },
      { id: 'pl-5', exerciseName: 'Lying Leg Curl', machineId: 'leg-curl', muscleGroup: 'Legs', sets: 3, reps: '12', weightKg: 22, restSeconds: 45 },
    ],
  },
  {
    id: 'plan-functional-hiit',
    name: 'Functional Athletic Flow',
    focus: 'Full Body & Core',
    description: 'Kettlebells, battle ropes, TRX suspension rows, and core mats.',
    isCustom: false,
    items: [
      { id: 'pf-1', exerciseName: 'Kettlebell Swings', machineId: 'kettlebells', muscleGroup: 'Glutes', sets: 3, reps: '15', weightKg: 12, restSeconds: 45 },
      { id: 'pf-2', exerciseName: 'Battle Rope Waves', machineId: 'battle-ropes', muscleGroup: 'Full body', sets: 4, reps: '30s', weightKg: 0, restSeconds: 40 },
      { id: 'pf-3', exerciseName: 'TRX Suspension Rows', machineId: 'trx-trainer', muscleGroup: 'Back', sets: 3, reps: '12', weightKg: 0, restSeconds: 45 },
      { id: 'pf-4', exerciseName: 'Forearm Core Plank', machineId: 'exercise-mats', muscleGroup: 'Core', sets: 3, reps: '45s', weightKg: 0, restSeconds: 30 },
    ],
  },
  {
    id: 'plan-yoga-recovery',
    name: 'Mindful Yoga & Recovery',
    focus: 'Mobility, Balance & Recovery',
    description: 'Gentle yoga flow, Pilates stability, foam rolling, and meditation.',
    isCustom: false,
    items: [
      { id: 'py-1', exerciseName: 'Surya Namaskar Flow', machineId: 'yoga-mats', muscleGroup: 'Stretching', sets: 1, reps: '10 min', weightKg: 0, restSeconds: 20 },
      { id: 'py-2', exerciseName: 'Pilates Ball Core Balance', machineId: 'pilates-balls', muscleGroup: 'Core', sets: 3, reps: '12', weightKg: 0, restSeconds: 30 },
      { id: 'py-3', exerciseName: 'Foam Roller Recovery', machineId: 'foam-rollers', muscleGroup: 'Stretching', sets: 1, reps: '8 min', weightKg: 0, restSeconds: 15 },
      { id: 'py-4', exerciseName: 'Guided Breath Meditation', machineId: 'meditation-cushions', muscleGroup: 'Stretching', sets: 1, reps: '5 min', weightKg: 0, restSeconds: 15 },
    ],
  },
];

export function loadCityGymState(): CityGymPersistedState {
  try {
    const raw = window.localStorage.getItem(CITY_GYM_STORAGE_KEY);
    if (!raw) return EMPTY_CITY_GYM_STATE;
    const parsed = JSON.parse(raw) as Partial<CityGymPersistedState>;
    return {
      ...EMPTY_CITY_GYM_STATE,
      ...parsed,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      personalRecords:
        parsed.personalRecords && typeof parsed.personalRecords === 'object'
          ? parsed.personalRecords
          : {},
      customPlans: Array.isArray(parsed.customPlans) ? parsed.customPlans : [],
      hydrationLogs: Array.isArray(parsed.hydrationLogs) ? parsed.hydrationLogs : [],
      lockerGear: {
        ...DEFAULT_LOCKER_GEAR,
        ...(parsed.lockerGear ?? {}),
      },
      machineSettings:
        parsed.machineSettings && typeof parsed.machineSettings === 'object'
          ? parsed.machineSettings
          : {},
    };
  } catch {
    return EMPTY_CITY_GYM_STATE;
  }
}

export function saveCityGymState(state: CityGymPersistedState): void {
  try {
    window.localStorage.setItem(CITY_GYM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Rough MET-based calorie estimate (clearly labeled in UI as an approximate estimate,
 * not a medical or biometric measurement).
 */
export function estimateWorkoutCalories(params: {
  animKey: string;
  durationSeconds: number;
  speedKmh?: number;
  inclinePct?: number;
  resistanceLevel?: number;
  weightKg?: number;
}): number {
  const { animKey, durationSeconds, speedKmh = 0, inclinePct = 0, resistanceLevel = 0, weightKg = 0 } = params;
  if (durationSeconds <= 0) return 0;
  const baseMet = EXERCISE_ANIMATION_MAP[animKey]?.metValue ?? 4.5;
  const intensityBonus =
    Math.max(0, speedKmh - 5) * 0.25 +
    inclinePct * 0.14 +
    Math.max(0, resistanceLevel - 3) * 0.18 +
    Math.min(2.5, weightKg * 0.025);
  const effectiveMet = Math.max(1.2, Math.min(13.5, baseMet + intensityBonus));
  const referenceBodyMassKg = 58;
  const kcal = (effectiveMet * referenceBodyMassKg * (durationSeconds / 3600));
  return Math.max(1, Math.round(kcal));
}

export function estimateCardioDistanceKm(speedKmh: number, durationSeconds: number): number {
  if (speedKmh <= 0 || durationSeconds <= 0) return 0;
  return Number(((speedKmh * durationSeconds) / 3600).toFixed(2));
}

export function recordCompletedWorkout(
  prev: CityGymPersistedState,
  sessionInput: Omit<CityGymSessionRecord, 'id' | 'dateISO'>
): { nextState: CityGymPersistedState; created: CityGymSessionRecord; isNewPR: boolean } {
  const nowIso = new Date().toISOString();
  const created: CityGymSessionRecord = {
    ...sessionInput,
    id: `cg-sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateISO: nowIso,
  };

  const prKey = created.exerciseName.toLowerCase();
  const existingPr = prev.personalRecords[prKey];
  const dist = created.distanceKm ?? 0;

  let isNewPR = false;
  if (!existingPr) {
    isNewPR = created.weightKg > 0 || dist > 0 || created.durationSeconds >= 10;
  } else {
    if (
      created.weightKg > existingPr.maxWeightKg ||
      dist > existingPr.bestDistanceKm ||
      created.durationSeconds > existingPr.bestDurationSec
    ) {
      isNewPR = true;
    }
  }

  const nextPr: PersonalRecordEntry = {
    exerciseName: created.exerciseName,
    machineName: created.machineName,
    maxWeightKg: Math.max(existingPr?.maxWeightKg ?? 0, created.weightKg),
    maxSets: Math.max(existingPr?.maxSets ?? 0, created.setsCompleted),
    bestDistanceKm: Math.max(existingPr?.bestDistanceKm ?? 0, dist),
    bestDurationSec: Math.max(existingPr?.bestDurationSec ?? 0, created.durationSeconds),
    updatedAt: nowIso,
  };

  const nextState: CityGymPersistedState = {
    ...prev,
    sessions: [created, ...prev.sessions].slice(0, 120),
    personalRecords: {
      ...prev.personalRecords,
      [prKey]: nextPr,
    },
  };

  return { nextState, created, isNewPR };
}

export function getLocalDateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getTodayHydrationEntries(logs: HydrationEntry[]): HydrationEntry[] {
  const todayKey = getLocalDateKey(new Date().toISOString());
  return logs.filter((entry) => getLocalDateKey(entry.dateISO) === todayKey);
}

export function getTodayHydrationMl(logs: HydrationEntry[]): number {
  return getTodayHydrationEntries(logs).reduce((sum, e) => sum + e.amountMl, 0);
}

export function addHydrationServing(
  prev: CityGymPersistedState,
  amountMl = 250,
  label = 'Water Bottle Serving'
): CityGymPersistedState {
  const entry: HydrationEntry = {
    id: `hyd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    dateISO: new Date().toISOString(),
    amountMl,
    label,
  };
  return {
    ...prev,
    hydrationLogs: [entry, ...prev.hydrationLogs].slice(0, 150),
  };
}

export function removeLastTodayHydrationServing(
  prev: CityGymPersistedState
): CityGymPersistedState {
  const todayKey = getLocalDateKey(new Date().toISOString());
  const idx = prev.hydrationLogs.findIndex((e) => getLocalDateKey(e.dateISO) === todayKey);
  if (idx === -1) return prev;
  const nextLogs = [...prev.hydrationLogs];
  nextLogs.splice(idx, 1);
  return {
    ...prev,
    hydrationLogs: nextLogs,
  };
}

export function removeHydrationEntryById(
  prev: CityGymPersistedState,
  id: string
): CityGymPersistedState {
  return {
    ...prev,
    hydrationLogs: prev.hydrationLogs.filter((e) => e.id !== id),
  };
}

export function getLast7DaysChartData(
  sessions: CityGymSessionRecord[],
  hydrationLogs: HydrationEntry[]
): {
  dayLabel: string;
  dateKey: string;
  sessionsCount: number;
  totalSets: number;
  activeMinutes: number;
  hydrationMl: number;
}[] {
  const out: {
    dayLabel: string;
    dateKey: string;
    sessionsCount: number;
    totalSets: number;
    activeMinutes: number;
    hydrationMl: number;
  }[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const key = getLocalDateKey(d.toISOString());
    const label = d.toLocaleDateString([], { weekday: 'short' });
    const daySessions = sessions.filter((s) => getLocalDateKey(s.dateISO) === key);
    const dayHydration = hydrationLogs.filter((h) => getLocalDateKey(h.dateISO) === key);
    out.push({
      dayLabel: label,
      dateKey: key,
      sessionsCount: daySessions.length,
      totalSets: daySessions.reduce((acc, s) => acc + s.setsCompleted, 0),
      activeMinutes: Math.round(daySessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60),
      hydrationMl: dayHydration.reduce((acc, h) => acc + h.amountMl, 0),
    });
  }
  return out;
}

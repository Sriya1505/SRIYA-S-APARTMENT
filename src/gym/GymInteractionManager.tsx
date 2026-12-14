import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CharacterAnimState } from '../character/characterTypes';
import { useCharacterState } from '../character/CharacterStateManager';
import { ExerciseDefinition, MuscleGroup } from './exerciseLibraryData';
import { GYM_STATIONS, GymEquipmentId } from './FitnessCharacterAnimations';

const GYM_STORAGE_KEY = 'my-dream-apartment-gym-v1';

export interface LoggedExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
  sets: number;
  reps: string;
  restSeconds: number;
  completed: boolean;
  notes: string;
}

export interface WorkoutHistoryEntry {
  id: string;
  dateISO: string;
  durationSeconds: number;
  exercisesCompleted: number;
  totalSets: number;
  summary: string;
}

export interface ActiveWorkoutSession {
  equipmentId: GymEquipmentId;
  exerciseName: string;
  animState: CharacterAnimState;
  status: 'active' | 'paused' | 'resting';
  elapsedSeconds: number;
  restSecondsLeft: number;
}

interface PersistedGymData {
  todayExercises: LoggedExercise[];
  workoutHistory: WorkoutHistoryEntry[];
  customExercises: ExerciseDefinition[];
  personalNotes: string;
  gymLedOn: boolean;
}

// Starts strictly EMPTY — zero fake preloaded workout statistics or history!
const EMPTY_GYM_DATA: PersistedGymData = {
  todayExercises: [],
  workoutHistory: [],
  customExercises: [],
  personalNotes: '',
  gymLedOn: true,
};

function loadGymData(): PersistedGymData {
  try {
    const raw = window.localStorage.getItem(GYM_STORAGE_KEY);
    if (!raw) return EMPTY_GYM_DATA;
    const parsed = JSON.parse(raw) as Partial<PersistedGymData>;
    return {
      ...EMPTY_GYM_DATA,
      ...parsed,
      todayExercises: Array.isArray(parsed.todayExercises) ? parsed.todayExercises : [],
      workoutHistory: Array.isArray(parsed.workoutHistory) ? parsed.workoutHistory : [],
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
    };
  } catch {
    return EMPTY_GYM_DATA;
  }
}

interface GymContextValue {
  todayExercises: LoggedExercise[];
  workoutHistory: WorkoutHistoryEntry[];
  customExercises: ExerciseDefinition[];
  personalNotes: string;
  gymLedOn: boolean;
  activeSession: ActiveWorkoutSession | null;
  toggleGymLed: () => void;
  startEquipmentWorkout: (
    equipmentId: GymEquipmentId,
    exerciseName?: string,
    customAnim?: CharacterAnimState
  ) => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  startRestTimer: (seconds: number) => void;
  stopWorkout: (saveSession?: boolean) => void;
  addTodayExercise: (ex: Omit<LoggedExercise, 'id' | 'completed'>) => void;
  updateTodayExercise: (id: string, patch: Partial<LoggedExercise>) => void;
  deleteTodayExercise: (id: string) => void;
  toggleExerciseCompleted: (id: string) => void;
  saveWorkoutToHistory: () => boolean;
  addCustomExercise: (ex: Omit<ExerciseDefinition, 'id' | 'isCustom'>) => void;
  setPersonalNotes: (notes: string) => void;
}

const GymContext = createContext<GymContextValue | null>(null);

export const GymProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setLockedAnim, playTransientAnim } = useCharacterState();
  const [data, setData] = useState<PersistedGymData>(() => loadGymData());
  const [activeSession, setActiveSession] = useState<ActiveWorkoutSession | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(GYM_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota
    }
  }, [data]);

  // Live Workout Duration Stopwatch & Rest Countdown Timer
  useEffect(() => {
    if (!activeSession || activeSession.status === 'paused') return;
    const id = window.setInterval(() => {
      setActiveSession((prev) => {
        if (!prev || prev.status === 'paused') return prev;
        if (prev.status === 'resting') {
          const nextRest = Math.max(0, prev.restSecondsLeft - 1);
          if (nextRest === 0) {
            setLockedAnim(prev.animState);
            return { ...prev, status: 'active', restSecondsLeft: 0 };
          }
          return { ...prev, elapsedSeconds: prev.elapsedSeconds + 1, restSecondsLeft: nextRest };
        }
        return { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSession?.status, setLockedAnim]);

  const toggleGymLed = useCallback(() => {
    setData((prev) => ({ ...prev, gymLedOn: !prev.gymLedOn }));
  }, []);

  const startEquipmentWorkout = useCallback(
    (equipmentId: GymEquipmentId, exerciseName?: string, customAnim?: CharacterAnimState) => {
      const station = GYM_STATIONS[equipmentId];
      const anim = customAnim ?? station.animState;
      setActiveSession({
        equipmentId,
        exerciseName: exerciseName ?? station.defaultExercise,
        animState: anim,
        status: 'active',
        elapsedSeconds: 0,
        restSecondsLeft: 0,
      });
      setLockedAnim(anim);
    },
    [setLockedAnim]
  );

  const pauseWorkout = useCallback(() => {
    setActiveSession((prev) => (prev ? { ...prev, status: 'paused' } : null));
    setLockedAnim('RESTING');
  }, [setLockedAnim]);

  const resumeWorkout = useCallback(() => {
    setActiveSession((prev) => {
      if (!prev) return null;
      setLockedAnim(prev.animState);
      return { ...prev, status: 'active', restSecondsLeft: 0 };
    });
  }, [setLockedAnim]);

  const startRestTimer = useCallback(
    (seconds: number) => {
      setActiveSession((prev) =>
        prev ? { ...prev, status: 'resting', restSecondsLeft: seconds } : null
      );
      setLockedAnim('RESTING');
    },
    [setLockedAnim]
  );

  const saveWorkoutToHistory = useCallback((): boolean => {
    const completedList = data.todayExercises.filter((e) => e.completed);
    const duration = activeSession?.elapsedSeconds ?? 0;
    if (completedList.length === 0 && duration < 5) return false;

    const totalSets = completedList.reduce((acc, e) => acc + e.sets, 0);
    const entry: WorkoutHistoryEntry = {
      id: `wh-${Date.now()}`,
      dateISO: new Date().toISOString(),
      durationSeconds: duration,
      exercisesCompleted: completedList.length || (activeSession ? 1 : 0),
      totalSets: totalSets || 1,
      summary:
        completedList.length > 0
          ? completedList.map((e) => e.name).join(', ')
          : activeSession?.exerciseName ?? 'Home Gym Session',
    };

    setData((prev) => ({
      ...prev,
      workoutHistory: [entry, ...prev.workoutHistory].slice(0, 50),
    }));
    playTransientAnim('CELEBRATING', 1500);
    return true;
  }, [data.todayExercises, activeSession, playTransientAnim]);

  const stopWorkout = useCallback(
    (saveSession = false) => {
      if (saveSession) {
        saveWorkoutToHistory();
      }
      setActiveSession(null);
      setLockedAnim(null);
    },
    [saveWorkoutToHistory, setLockedAnim]
  );

  const addTodayExercise = useCallback((ex: Omit<LoggedExercise, 'id' | 'completed'>) => {
    const item: LoggedExercise = {
      ...ex,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completed: false,
    };
    setData((prev) => ({ ...prev, todayExercises: [...prev.todayExercises, item] }));
  }, []);

  const updateTodayExercise = useCallback((id: string, patch: Partial<LoggedExercise>) => {
    setData((prev) => ({
      ...prev,
      todayExercises: prev.todayExercises.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteTodayExercise = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      todayExercises: prev.todayExercises.filter((e) => e.id !== id),
    }));
  }, []);

  const toggleExerciseCompleted = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      todayExercises: prev.todayExercises.map((e) =>
        e.id === id ? { ...e, completed: !e.completed } : e
      ),
    }));
  }, []);

  const addCustomExercise = useCallback((ex: Omit<ExerciseDefinition, 'id' | 'isCustom'>) => {
    const created: ExerciseDefinition = {
      ...ex,
      id: `custom-ex-${Date.now()}`,
      isCustom: true,
    };
    setData((prev) => ({ ...prev, customExercises: [created, ...prev.customExercises] }));
  }, []);

  const setPersonalNotes = useCallback((personalNotes: string) => {
    setData((prev) => ({ ...prev, personalNotes }));
  }, []);

  return (
    <GymContext.Provider
      value={{
        todayExercises: data.todayExercises,
        workoutHistory: data.workoutHistory,
        customExercises: data.customExercises,
        personalNotes: data.personalNotes,
        gymLedOn: data.gymLedOn,
        activeSession,
        toggleGymLed,
        startEquipmentWorkout,
        pauseWorkout,
        resumeWorkout,
        startRestTimer,
        stopWorkout,
        addTodayExercise,
        updateTodayExercise,
        deleteTodayExercise,
        toggleExerciseCompleted,
        saveWorkoutToHistory,
        addCustomExercise,
        setPersonalNotes,
      }}
    >
      {children}
    </GymContext.Provider>
  );
};

export function useGym() {
  const ctx = useContext(GymContext);
  if (!ctx) throw new Error('useGym must be used within GymProvider');
  return ctx;
}

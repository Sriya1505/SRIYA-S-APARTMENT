import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import {
  applySnapshotEntries,
  clearAllSavedGameData,
  collectAllLocalStorageEntries,
  loadSnapshotFromIndexedDB,
  saveSnapshotToIndexedDB,
} from './saveManager';
import {
  ACHIEVEMENTS,
  AchievementId,
  CINEMA_CHANNELS,
  NpcVisitorDef,
  SeasonOccasionId,
  SmartHomeModeId,
} from './worldData';

const WORLD_STORAGE_KEY = 'sriyas-world-core-v1';

export type ExtendedWeatherMode = 'clear' | 'rain' | 'thunderstorm' | 'windy';
export type SocialEventType = 'none' | 'hangout' | 'movie-night' | 'birthday-party';

interface PersistedWorldState {
  // Smart Home & Environment
  acTemp: number;
  smartMode: SmartHomeModeId;
  seasonOccasion: SeasonOccasionId;
  extendedWeather: ExtendedWeatherMode;
  // Beauty & Self-care
  skincareDoneIds: string[];
  activePerfume: string;
  activePersonalItems: string[];
  // Laundry
  unfoldedLaundry: number;
  foldedStacks: number;
  // Home Theatre
  projectorOn: boolean;
  cinemaChannelId: string;
  popcornReady: boolean;
  movieNightActive: boolean;
  // Rooftop & Pool
  rooftopLightsOn: boolean;
  rooftopFlowersGrowth: number;
  // Daily Life & Achievements
  routineCompletedIds: string[];
  activityHistory: { id: string; text: string; at: string }[];
  unlockedAchievements: AchievementId[];
  // Social
  activeVisitors: NpcVisitorDef['id'][];
  socialEvent: SocialEventType;
}

const DEFAULT_WORLD_STATE: PersistedWorldState = {
  acTemp: 22,
  smartMode: 'morning',
  seasonOccasion: 'none',
  extendedWeather: 'clear',
  skincareDoneIds: [],
  activePerfume: 'sakura-mist',
  activePersonalItems: ['pearl-watch', 'hydro-flask'],
  unfoldedLaundry: 1,
  foldedStacks: 0,
  projectorOn: false,
  cinemaChannelId: CINEMA_CHANNELS[0].id,
  popcornReady: false,
  movieNightActive: false,
  rooftopLightsOn: true,
  rooftopFlowersGrowth: 35,
  routineCompletedIds: [],
  activityHistory: [],
  unlockedAchievements: [],
  activeVisitors: [],
  socialEvent: 'none',
};

const VALID_ACHIEVEMENT_IDS = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

function loadWorldState(): PersistedWorldState {
  try {
    const raw = window.localStorage.getItem(WORLD_STORAGE_KEY);
    if (!raw) return DEFAULT_WORLD_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedWorldState> & {
      pet?: unknown;
      unlockedAchievements?: string[];
      routineCompletedIds?: string[];
    };
    // Safely migrate legacy saves by dropping obsolete pet fields while preserving ALL other progress
    const { pet: _legacyPet, ...rest } = parsed;
    void _legacyPet;
    return {
      ...DEFAULT_WORLD_STATE,
      ...rest,
      skincareDoneIds: parsed.skincareDoneIds ?? [],
      activePersonalItems: parsed.activePersonalItems ?? DEFAULT_WORLD_STATE.activePersonalItems,
      routineCompletedIds: (parsed.routineCompletedIds ?? []).filter((id) => id !== 'e-pet'),
      activityHistory: parsed.activityHistory ?? [],
      unlockedAchievements: (parsed.unlockedAchievements ?? []).filter((id): id is AchievementId =>
        VALID_ACHIEVEMENT_IDS.has(id)
      ),
      activeVisitors: parsed.activeVisitors ?? [],
    };
  } catch {
    return DEFAULT_WORLD_STATE;
  }
}

interface WorldContextValue {
  // Smart Home & Environment
  acTemp: number;
  setAcTemp: (t: number) => void;
  smartMode: SmartHomeModeId;
  setSmartMode: (m: SmartHomeModeId) => void;
  seasonOccasion: SeasonOccasionId;
  setSeasonOccasion: (s: SeasonOccasionId) => void;
  extendedWeather: ExtendedWeatherMode;
  setExtendedWeather: (w: ExtendedWeatherMode) => void;

  // Beauty Studio
  skincareDoneIds: string[];
  activePerfume: string;
  activePersonalItems: string[];
  toggleSkincareStep: (id: string) => void;
  setActivePerfume: (id: string) => void;
  togglePersonalItem: (id: string) => void;

  // Laundry Room
  washerRunning: boolean;
  washerProgress: number;
  dryerRunning: boolean;
  dryerProgress: number;
  unfoldedLaundry: number;
  foldedStacks: number;
  startWashCycle: () => void;
  startDryCycle: () => void;
  foldLaundry: () => void;

  // Home Theatre
  projectorOn: boolean;
  cinemaChannelId: string;
  popcornReady: boolean;
  movieNightActive: boolean;
  toggleProjector: () => void;
  setCinemaChannelId: (id: string) => void;
  makePopcorn: () => void;
  toggleMovieNight: () => void;

  // Rooftop & Pool
  isSwimming: boolean;
  setIsSwimming: (v: boolean) => void;
  rooftopLightsOn: boolean;
  toggleRooftopLights: () => void;
  rooftopFlowersGrowth: number;
  waterRooftopFlowers: () => void;

  // Daily Routine & Achievements
  routineCompletedIds: string[];
  toggleRoutineTask: (id: string) => void;
  activityHistory: { id: string; text: string; at: string }[];
  logWorldActivity: (text: string) => void;
  unlockedAchievements: AchievementId[];
  unlockAchievement: (id: AchievementId) => boolean;
  latestAchievementBanner: { title: string; icon: string; rewardLabel: string } | null;

  // Social Life & Visitors
  activeVisitors: NpcVisitorDef['id'][];
  socialEvent: SocialEventType;
  toggleVisitor: (id: NpcVisitorDef['id']) => void;
  startSocialEvent: (evt: SocialEventType) => void;

  // Save Manager (IndexedDB + localStorage)
  lastSavedAt: string | null;
  manualSaveNow: () => Promise<string>;
  restoreBackupNow: () => Promise<boolean>;
  exportSaveJson: () => string;
  resetFullWorld: () => Promise<void>;
}

const WorldContext = createContext<WorldContextValue | null>(null);

export const WorldProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();

  const [data, setData] = useState<PersistedWorldState>(() => loadWorldState());
  const [washerRunning, setWasherRunning] = useState(false);
  const [washerProgress, setWasherProgress] = useState(0);
  const [dryerRunning, setDryerRunning] = useState(false);
  const [dryerProgress, setDryerProgress] = useState(0);
  const [isSwimming, setIsSwimming] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [latestAchievementBanner, setLatestAchievementBanner] = useState<{
    title: string;
    icon: string;
    rewardLabel: string;
  } | null>(null);

  // Persist to localStorage & auto-snapshot to IndexedDB
  useEffect(() => {
    try {
      window.localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
    const id = window.setTimeout(() => {
      void saveSnapshotToIndexedDB('latest').then((snap) => setLastSavedAt(snap.savedAt));
    }, 600);
    return () => window.clearTimeout(id);
  }, [data]);

  // Live Washing Machine timer
  useEffect(() => {
    if (!washerRunning) return;
    const id = window.setInterval(() => {
      setWasherProgress((p) => {
        if (p >= 100) {
          setWasherRunning(false);
          return 100;
        }
        return Math.min(100, p + 12.5);
      });
    }, 800);
    return () => window.clearInterval(id);
  }, [washerRunning]);

  // Live Dryer timer
  useEffect(() => {
    if (!dryerRunning) return;
    const id = window.setInterval(() => {
      setDryerProgress((p) => {
        if (p >= 100) {
          setDryerRunning(false);
          setData((prev) => ({ ...prev, unfoldedLaundry: prev.unfoldedLaundry + 1 }));
          return 100;
        }
        return Math.min(100, p + 14);
      });
    }, 800);
    return () => window.clearInterval(id);
  }, [dryerRunning]);

  const logWorldActivity = useCallback((text: string) => {
    setData((prev) => ({
      ...prev,
      activityHistory: [
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          text,
          at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.activityHistory,
      ].slice(0, 40),
    }));
  }, []);

  const unlockAchievement = useCallback(
    (id: AchievementId): boolean => {
      let newlyUnlocked = false;
      setData((prev) => {
        if (prev.unlockedAchievements.includes(id)) return prev;
        newlyUnlocked = true;
        const nextList: AchievementId[] = [...prev.unlockedAchievements, id];
        // Auto-unlock Apartment Perfectionist once 5+ achievements are earned!
        if (
          nextList.length >= 5 &&
          !nextList.includes('apartment-perfectionist') &&
          id !== 'apartment-perfectionist'
        ) {
          nextList.push('apartment-perfectionist');
        }
        return { ...prev, unlockedAchievements: nextList };
      });
      if (newlyUnlocked) {
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) {
          setLatestAchievementBanner({
            title: def.title,
            icon: def.icon,
            rewardLabel: def.unlockLabel,
          });
          window.setTimeout(() => setLatestAchievementBanner(null), 3600);
        }
      }
      return newlyUnlocked;
    },
    []
  );

  // ================= SMART HOME, BEAUTY, LAUNDRY, THEATRE, ROOFTOP =================

  const setAcTemp = useCallback((t: number) => {
    setData((prev) => ({ ...prev, acTemp: Math.max(18, Math.min(26, t)) }));
  }, []);

  const setSmartMode = useCallback(
    (m: SmartHomeModeId) => {
      setData((prev) => ({ ...prev, smartMode: m }));
      logWorldActivity(`Activated Smart Home ${m.toUpperCase()} Mode`);
    },
    [logWorldActivity]
  );

  const setSeasonOccasion = useCallback((s: SeasonOccasionId) => {
    setData((prev) => ({ ...prev, seasonOccasion: s }));
  }, []);

  const setExtendedWeather = useCallback((w: ExtendedWeatherMode) => {
    setData((prev) => ({ ...prev, extendedWeather: w }));
  }, []);

  const toggleSkincareStep = useCallback(
    (id: string) => {
      playTransientAnim('INTERACTING', 900);
      setData((prev) => {
        const exists = prev.skincareDoneIds.includes(id);
        const next = exists
          ? prev.skincareDoneIds.filter((x) => x !== id)
          : [...prev.skincareDoneIds, id];
        const nextRoutine =
          next.length >= 3 && !prev.routineCompletedIds.includes('m-skin')
            ? [...prev.routineCompletedIds, 'm-skin']
            : prev.routineCompletedIds;
        return { ...prev, skincareDoneIds: next, routineCompletedIds: nextRoutine };
      });
    },
    [playTransientAnim]
  );

  const setActivePerfume = useCallback(
    (id: string) => {
      playTransientAnim('CELEBRATING', 900);
      setData((prev) => ({ ...prev, activePerfume: id }));
      logWorldActivity('Spritzed signature pastel perfume 🌸');
    },
    [playTransientAnim, logWorldActivity]
  );

  const togglePersonalItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      activePersonalItems: prev.activePersonalItems.includes(id)
        ? prev.activePersonalItems.filter((x) => x !== id)
        : [...prev.activePersonalItems, id],
    }));
  }, []);

  const startWashCycle = useCallback(() => {
    setWasherProgress(8);
    setWasherRunning(true);
    playTransientAnim('INTERACTING', 1000);
    logWorldActivity('Started pastel washing machine cycle 🫧');
  }, [playTransientAnim, logWorldActivity]);

  const startDryCycle = useCallback(() => {
    setDryerProgress(8);
    setDryerRunning(true);
    playTransientAnim('INTERACTING', 1000);
    logWorldActivity('Started tumble dryer cycle 🌀');
  }, [playTransientAnim, logWorldActivity]);

  const foldLaundry = useCallback(() => {
    playTransientAnim('CLEANING', 1400);
    setData((prev) => {
      if (prev.unfoldedLaundry <= 0) return prev;
      return {
        ...prev,
        unfoldedLaundry: prev.unfoldedLaundry - 1,
        foldedStacks: prev.foldedStacks + 1,
        routineCompletedIds: prev.routineCompletedIds.includes('n-laundry')
          ? prev.routineCompletedIds
          : [...prev.routineCompletedIds, 'n-laundry'],
      };
    });
    logWorldActivity('Folded fresh laundry neatly 🧺');
  }, [playTransientAnim, logWorldActivity]);

  const toggleProjector = useCallback(() => {
    setData((prev) => ({ ...prev, projectorOn: !prev.projectorOn }));
  }, []);

  const setCinemaChannelId = useCallback((id: string) => {
    setData((prev) => ({ ...prev, cinemaChannelId: id, projectorOn: true }));
  }, []);

  const makePopcorn = useCallback(() => {
    playTransientAnim('COOKING', 1200);
    setData((prev) => ({ ...prev, popcornReady: true }));
    logWorldActivity('Popped warm butter theatre popcorn 🍿');
  }, [playTransientAnim, logWorldActivity]);

  const toggleMovieNight = useCallback(() => {
    setData((prev) => {
      const next = !prev.movieNightActive;
      return {
        ...prev,
        movieNightActive: next,
        projectorOn: next ? true : prev.projectorOn,
        routineCompletedIds:
          next && !prev.routineCompletedIds.includes('n-movie')
            ? [...prev.routineCompletedIds, 'n-movie']
            : prev.routineCompletedIds,
      };
    });
    unlockAchievement('movie-night');
    logWorldActivity('Started cozy Home Theatre Movie Night 🎬');
  }, [unlockAchievement, logWorldActivity]);

  const toggleRooftopLights = useCallback(() => {
    setData((prev) => ({ ...prev, rooftopLightsOn: !prev.rooftopLightsOn }));
  }, []);

  const waterRooftopFlowers = useCallback(() => {
    playTransientAnim('WATERING', 1500);
    setData((prev) => ({
      ...prev,
      rooftopFlowersGrowth: Math.min(100, prev.rooftopFlowersGrowth + 15),
      routineCompletedIds: prev.routineCompletedIds.includes('a-plants')
        ? prev.routineCompletedIds
        : [...prev.routineCompletedIds, 'a-plants'],
    }));
    unlockAchievement('plant-mom');
    logWorldActivity('Watered rooftop sky garden flowers 🌸');
  }, [playTransientAnim, unlockAchievement, logWorldActivity]);

  const toggleRoutineTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      routineCompletedIds: prev.routineCompletedIds.includes(id)
        ? prev.routineCompletedIds.filter((x) => x !== id)
        : [...prev.routineCompletedIds, id],
    }));
  }, []);

  const toggleVisitor = useCallback(
    (id: NpcVisitorDef['id']) => {
      setData((prev) => {
        const exists = prev.activeVisitors.includes(id);
        return {
          ...prev,
          activeVisitors: exists
            ? prev.activeVisitors.filter((v) => v !== id)
            : [...prev.activeVisitors, id],
        };
      });
      logWorldActivity(`Updated apartment guest list (${id})`);
    },
    [logWorldActivity]
  );

  const startSocialEvent = useCallback(
    (evt: SocialEventType) => {
      setData((prev) => ({
        ...prev,
        socialEvent: evt,
        activeVisitors: evt === 'none' ? [] : ['maya', 'chloe', 'aarav'],
        seasonOccasion: evt === 'birthday-party' ? 'birthday' : prev.seasonOccasion,
        movieNightActive: evt === 'movie-night' ? true : prev.movieNightActive,
      }));
      if (evt !== 'none') {
        playTransientAnim('CELEBRATING', 1500);
        logWorldActivity(`Hosted ${evt.replace('-', ' ')} with friends! 🎉`);
      }
    },
    [playTransientAnim, logWorldActivity]
  );

  // ================= SAVE MANAGER =================

  const manualSaveNow = useCallback(async () => {
    const snap = await saveSnapshotToIndexedDB('backup');
    await saveSnapshotToIndexedDB('latest');
    setLastSavedAt(snap.savedAt);
    return snap.savedAt;
  }, []);

  const restoreBackupNow = useCallback(async () => {
    const backup = await loadSnapshotFromIndexedDB('backup');
    if (!backup) return false;
    applySnapshotEntries(backup.entries);
    window.location.reload();
    return true;
  }, []);

  const exportSaveJson = useCallback(() => {
    return JSON.stringify(
      {
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        entries: collectAllLocalStorageEntries(),
      },
      null,
      2
    );
  }, []);

  const resetFullWorld = useCallback(async () => {
    await clearAllSavedGameData();
    window.location.reload();
  }, []);

  return (
    <WorldContext.Provider
      value={{
        acTemp: data.acTemp,
        setAcTemp,
        smartMode: data.smartMode,
        setSmartMode,
        seasonOccasion: data.seasonOccasion,
        setSeasonOccasion,
        extendedWeather: data.extendedWeather,
        setExtendedWeather,
        skincareDoneIds: data.skincareDoneIds,
        activePerfume: data.activePerfume,
        activePersonalItems: data.activePersonalItems,
        toggleSkincareStep,
        setActivePerfume,
        togglePersonalItem,
        washerRunning,
        washerProgress,
        dryerRunning,
        dryerProgress,
        unfoldedLaundry: data.unfoldedLaundry,
        foldedStacks: data.foldedStacks,
        startWashCycle,
        startDryCycle,
        foldLaundry,
        projectorOn: data.projectorOn,
        cinemaChannelId: data.cinemaChannelId,
        popcornReady: data.popcornReady,
        movieNightActive: data.movieNightActive,
        toggleProjector,
        setCinemaChannelId,
        makePopcorn,
        toggleMovieNight,
        isSwimming,
        setIsSwimming,
        rooftopLightsOn: data.rooftopLightsOn,
        toggleRooftopLights,
        rooftopFlowersGrowth: data.rooftopFlowersGrowth,
        waterRooftopFlowers,
        routineCompletedIds: data.routineCompletedIds,
        toggleRoutineTask,
        activityHistory: data.activityHistory,
        logWorldActivity,
        unlockedAchievements: data.unlockedAchievements,
        unlockAchievement,
        latestAchievementBanner,
        activeVisitors: data.activeVisitors,
        socialEvent: data.socialEvent,
        toggleVisitor,
        startSocialEvent,
        lastSavedAt,
        manualSaveNow,
        restoreBackupNow,
        exportSaveJson,
        resetFullWorld,
      }}
    >
      {children}
    </WorldContext.Provider>
  );
};

export function useWorld() {
  const ctx = useContext(WorldContext);
  if (!ctx) throw new Error('useWorld must be used within WorldProvider');
  return ctx;
}

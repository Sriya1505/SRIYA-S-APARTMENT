/**
 * 100% Empty-Start Persistent Arcade Store for Sriya's World.
 * - Zero preloaded games, zero fake high scores, zero fake leaderboards, zero fake achievements,
 *   zero fake play history, zero fake online counts or platform connections.
 * - Persists ONLY genuine user-added games, favorites, real gameplay progress, real scores,
 *   real play history, and real gameplay-earned achievements under `sriyas-world-arcade-v1`.
 * - Resetting arcade data touches ONLY this key and never deletes unrelated world data.
 */

export const ARCADE_STORAGE_KEY = 'sriyas-world-arcade-v1';

export type ArcadeCategory =
  | 'Arcade'
  | 'Puzzle'
  | 'Racing'
  | 'Rhythm'
  | 'Sports'
  | 'Casual'
  | 'Custom';

export type BuiltInEngineId =
  | 'star-catcher'
  | 'memory-match'
  | 'pastel-racer'
  | 'sakura-rhythm'
  | 'hoop-star'
  | 'claw-machine';

export interface ArcadeGameEntry {
  id: string;
  title: string;
  category: ArcadeCategory;
  description: string;
  sourceType: 'built-in' | 'custom-web';
  engineId?: BuiltInEngineId;
  customUrl?: string;
  coverDataUrl?: string;
  icon: string;
  controlsHint: string;
  addedAt: string;
}

export interface ArcadeHighScoreRecord {
  gameId: string;
  gameTitle: string;
  bestScore: number;
  unit: 'pts' | 'moves' | 'catches';
  lowerIsBetter?: boolean;
  achievedAt: string;
}

export interface ArcadePlaySession {
  id: string;
  gameId: string;
  gameTitle: string;
  category: ArcadeCategory;
  score: number;
  unit: 'pts' | 'moves' | 'catches' | 'sec';
  durationSeconds: number;
  playedAt: string;
}

export interface ArcadeAchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface ArcadeAchievementUnlock {
  id: string;
  unlockedAt: string;
}

export interface SavedGameProgress {
  gameId: string;
  savedAt: string;
  state: Record<string, unknown>;
}

export interface PersistedArcadeState {
  libraryGames: ArcadeGameEntry[];
  favoriteGameIds: string[];
  playHistory: ArcadePlaySession[];
  highScores: Record<string, ArcadeHighScoreRecord>;
  savedProgress: Record<string, SavedGameProgress>;
  unlockedAchievements: ArcadeAchievementUnlock[];
  totalSessionsPlayed: number;
  totalPlaySeconds: number;
}

/**
 * Available opt-in playable game engines in the "Discover & Add Games" catalog.
 * IMPORTANT: None of these are preloaded into `libraryGames` — the Arcade starts 100% empty!
 */
export const DISCOVERABLE_PLAYABLE_GAMES: Array<{
  engineId: BuiltInEngineId;
  title: string;
  category: ArcadeCategory;
  icon: string;
  description: string;
  controlsHint: string;
  scoreUnit: 'pts' | 'moves' | 'catches';
  lowerIsBetter?: boolean;
}> = [
  {
    engineId: 'star-catcher',
    title: 'Star Catcher',
    category: 'Arcade',
    icon: '⭐',
    description: 'Catch falling pastel stars (+1) and hearts (+2) across 5 lanes in a timed run.',
    controlsHint: 'Keyboard: ← / → or A / D · Space: Pause · Gamepad D-Pad/Stick',
    scoreUnit: 'pts',
  },
  {
    engineId: 'memory-match',
    title: 'Pastel Memory Match',
    category: 'Puzzle',
    icon: '🎀',
    description: 'Flip and match all 8 pastel pairs in as few moves as possible.',
    controlsHint: 'Click or tap cards · Supports mid-game save',
    scoreUnit: 'moves',
    lowerIsBetter: true,
  },
  {
    engineId: 'pastel-racer',
    title: 'Pastel Street Racer',
    category: 'Racing',
    icon: '🏎️',
    description: 'Steer across 3 neon lanes and dodge cones to set a real personal distance score.',
    controlsHint: 'Keyboard: ← / → or A / D · Space: Pause · Gamepad Stick',
    scoreUnit: 'pts',
  },
  {
    engineId: 'sakura-rhythm',
    title: 'Sakura Beat Rhythm',
    category: 'Rhythm',
    icon: '🎵',
    description: 'Hit falling sakura notes in the pink zone across 4 tracks to build combos.',
    controlsHint: 'Keyboard: D / F / J / K · P: Pause · Gamepad Face Buttons',
    scoreUnit: 'pts',
  },
  {
    engineId: 'hoop-star',
    title: 'Hoop Star Basketball',
    category: 'Sports',
    icon: '🏀',
    description: 'Time your shot in the sweet spot for swishes (+2) and bank shots (+1).',
    controlsHint: 'Keyboard: Space to Shoot · P: Pause · Gamepad A Button',
    scoreUnit: 'pts',
  },
  {
    engineId: 'claw-machine',
    title: 'Plushie Claw Machine',
    category: 'Casual',
    icon: '🧸',
    description: 'Position the crane over pastel plushies and drop the claw cleanly.',
    controlsHint: 'Keyboard: ← / → or A / D · Space: Drop Claw · Gamepad Stick + A',
    scoreUnit: 'catches',
  },
];

export const ARCADE_ACHIEVEMENT_DEFS: ArcadeAchievementDef[] = [
  {
    id: 'first-game-added',
    title: 'Arcade Builder',
    description: 'Add your first game to your personal arcade library.',
    icon: '🎮',
  },
  {
    id: 'first-session',
    title: 'Press Start',
    description: 'Complete your first real gameplay session in the arcade.',
    icon: '✨',
  },
  {
    id: 'star-collector',
    title: 'Starlight Catcher',
    description: 'Score 15 or more points in a real Star Catcher session.',
    icon: '⭐',
  },
  {
    id: 'memory-master',
    title: 'Sharp Memory',
    description: 'Clear Pastel Memory Match in 14 moves or fewer.',
    icon: '🎀',
  },
  {
    id: 'street-racer',
    title: 'Neon Driver',
    description: 'Score 50 or more in Pastel Street Racer.',
    icon: '🏎️',
  },
  {
    id: 'arcade-curator',
    title: 'Dedicated Player',
    description: 'Favorite at least 2 games and complete 3 real play sessions.',
    icon: '🏆',
  },
];

export const EMPTY_ARCADE_STATE: PersistedArcadeState = {
  libraryGames: [],
  favoriteGameIds: [],
  playHistory: [],
  highScores: {},
  savedProgress: {},
  unlockedAchievements: [],
  totalSessionsPlayed: 0,
  totalPlaySeconds: 0,
};

export function loadArcadeState(): PersistedArcadeState {
  try {
    const raw = window.localStorage.getItem(ARCADE_STORAGE_KEY);
    if (!raw) return EMPTY_ARCADE_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedArcadeState>;
    return {
      libraryGames: Array.isArray(parsed.libraryGames) ? parsed.libraryGames : [],
      favoriteGameIds: Array.isArray(parsed.favoriteGameIds) ? parsed.favoriteGameIds : [],
      playHistory: Array.isArray(parsed.playHistory) ? parsed.playHistory : [],
      highScores: parsed.highScores && typeof parsed.highScores === 'object' ? parsed.highScores : {},
      savedProgress:
        parsed.savedProgress && typeof parsed.savedProgress === 'object' ? parsed.savedProgress : {},
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      totalSessionsPlayed: Number(parsed.totalSessionsPlayed) || 0,
      totalPlaySeconds: Number(parsed.totalPlaySeconds) || 0,
    };
  } catch {
    return EMPTY_ARCADE_STATE;
  }
}

export function saveArcadeState(state: PersistedArcadeState): void {
  try {
    window.localStorage.setItem(ARCADE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function clearArcadeStorage(): PersistedArcadeState {
  try {
    window.localStorage.removeItem(ARCADE_STORAGE_KEY);
  } catch {
    // ignore
  }
  return EMPTY_ARCADE_STATE;
}

/**
 * Evaluates ONLY genuine user gameplay & library state to unlock earned achievements.
 * Never unlocks anything on empty/initial state.
 */
export function evaluateArcadeAchievements(state: PersistedArcadeState): PersistedArcadeState {
  const unlockedIds = new Set(state.unlockedAchievements.map((a) => a.id));
  const newlyUnlocked: ArcadeAchievementUnlock[] = [];
  const now = new Date().toISOString();

  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !unlockedIds.has(id)) {
      unlockedIds.add(id);
      newlyUnlocked.push({ id, unlockedAt: now });
    }
  };

  tryUnlock('first-game-added', state.libraryGames.length >= 1);
  tryUnlock('first-session', state.totalSessionsPlayed >= 1);

  const starBest = Object.values(state.highScores).find(
    (h) => h.gameId === 'builtin-star-catcher'
  );
  tryUnlock('star-collector', Boolean(starBest && starBest.bestScore >= 15));

  const memBest = Object.values(state.highScores).find(
    (h) => h.gameId === 'builtin-memory-match'
  );
  tryUnlock('memory-master', Boolean(memBest && memBest.bestScore > 0 && memBest.bestScore <= 14));

  const raceBest = Object.values(state.highScores).find(
    (h) => h.gameId === 'builtin-pastel-racer'
  );
  tryUnlock('street-racer', Boolean(raceBest && raceBest.bestScore >= 50));

  tryUnlock(
    'arcade-curator',
    state.favoriteGameIds.length >= 2 && state.totalSessionsPlayed >= 3
  );

  if (newlyUnlocked.length === 0) return state;
  return {
    ...state,
    unlockedAchievements: [...newlyUnlocked, ...state.unlockedAchievements],
  };
}

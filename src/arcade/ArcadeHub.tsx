import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Clock,
  ExternalLink,
  Gamepad2,
  Heart,
  ImagePlus,
  Link2,
  Monitor,
  Music,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { ArcadeGameLauncher } from './ArcadePlayableEngines';
import {
  ARCADE_ACHIEVEMENT_DEFS,
  ArcadeCategory,
  ArcadeGameEntry,
  BuiltInEngineId,
  DISCOVERABLE_PLAYABLE_GAMES,
  PersistedArcadeState,
  clearArcadeStorage,
  evaluateArcadeAchievements,
  loadArcadeState,
  saveArcadeState,
} from './arcadeStore';

interface ArcadeHubProps {
  onOpenComputer?: () => void;
  onOpenMusic?: () => void;
  onFeedback?: (msg: string) => void;
}

const CATEGORIES: Array<'All' | ArcadeCategory> = [
  'All',
  'Arcade',
  'Puzzle',
  'Racing',
  'Rhythm',
  'Sports',
  'Casual',
  'Custom',
];

const ARCADE_OAUTH_API =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_ARCADE_OAUTH_URL || '';

export const ArcadeHub: React.FC<ArcadeHubProps> = ({
  onOpenComputer,
  onOpenMusic,
  onFeedback,
}) => {
  const [arcade, setArcade] = useState<PersistedArcadeState>(() => loadArcadeState());
  const [activeTab, setActiveTab] = useState<'library' | 'discover' | 'records' | 'history'>(
    'library'
  );
  const [launchingGameId, setLaunchingGameId] = useState<string | null>(null);

  // Library Search & Filter
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ArcadeCategory>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'score'>('recent');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add Custom Web Game Form
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<ArcadeCategory>('Custom');
  const [customUrl, setCustomUrl] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCover, setCustomCover] = useState<string | undefined>(undefined);
  const [customError, setCustomError] = useState<string | null>(null);

  // External Platform Connection Notice (honest, never fakes connection!)
  const [platformNotice, setPlatformNotice] = useState<string | null>(null);

  useEffect(() => {
    saveArcadeState(arcade);
  }, [arcade]);

  const updateArcade = (updater: (prev: PersistedArcadeState) => PersistedArcadeState) => {
    setArcade((prev) => evaluateArcadeAchievements(updater(prev)));
  };

  const addBuiltInGame = (engineId: BuiltInEngineId) => {
    const spec = DISCOVERABLE_PLAYABLE_GAMES.find((g) => g.engineId === engineId);
    if (!spec) return;
    const id = `builtin-${engineId}`;
    if (arcade.libraryGames.some((g) => g.id === id)) {
      onFeedback?.(`${spec.title} is already in your arcade library.`);
      return;
    }
    const entry: ArcadeGameEntry = {
      id,
      title: spec.title,
      category: spec.category,
      description: spec.description,
      sourceType: 'built-in',
      engineId: spec.engineId,
      icon: spec.icon,
      controlsHint: spec.controlsHint,
      addedAt: new Date().toISOString(),
    };
    updateArcade((prev) => ({
      ...prev,
      libraryGames: [entry, ...prev.libraryGames],
    }));
    onFeedback?.(`Added "${spec.title}" to your Arcade Library! 🎮`);
  };

  const handleAddCustomGame = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomError(null);
    const title = customTitle.trim();
    if (!title) {
      setCustomError('Please enter a game title.');
      return;
    }
    let cleanUrl: string | undefined;
    if (customUrl.trim()) {
      try {
        const parsed = new URL(
          /^https?:\/\//i.test(customUrl.trim()) ? customUrl.trim() : `https://${customUrl.trim()}`
        );
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          throw new Error('Only http/https URLs are supported.');
        }
        cleanUrl = parsed.toString();
      } catch {
        setCustomError('Please enter a valid web URL (e.g. https://example.com/game).');
        return;
      }
    }

    const entry: ArcadeGameEntry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title,
      category: customCategory,
      description: customDesc.trim() || 'Custom web game added by Sriya.',
      sourceType: 'custom-web',
      customUrl: cleanUrl,
      coverDataUrl: customCover,
      icon: '🕹️',
      controlsHint: 'Web Game Controls · Fullscreen & New Tab supported',
      addedAt: new Date().toISOString(),
    };
    updateArcade((prev) => ({
      ...prev,
      libraryGames: [entry, ...prev.libraryGames],
    }));
    setCustomTitle('');
    setCustomUrl('');
    setCustomDesc('');
    setCustomCover(undefined);
    setActiveTab('library');
    onFeedback?.(`Added "${entry.title}" to your Arcade Library! 🕹️`);
  };

  const removeGameFromLibrary = (id: string) => {
    updateArcade((prev) => {
      const nextProgress = { ...prev.savedProgress };
      delete nextProgress[id];
      return {
        ...prev,
        libraryGames: prev.libraryGames.filter((g) => g.id !== id),
        favoriteGameIds: prev.favoriteGameIds.filter((fid) => fid !== id),
        savedProgress: nextProgress,
      };
    });
    setConfirmRemoveId(null);
    onFeedback?.('Game removed from your Arcade Library.');
  };

  const toggleFavorite = (id: string) => {
    updateArcade((prev) => {
      const exists = prev.favoriteGameIds.includes(id);
      return {
        ...prev,
        favoriteGameIds: exists
          ? prev.favoriteGameIds.filter((f) => f !== id)
          : [id, ...prev.favoriteGameIds],
      };
    });
  };

  const handleSaveProgress = (gameId: string, state: Record<string, unknown>) => {
    updateArcade((prev) => ({
      ...prev,
      savedProgress: {
        ...prev.savedProgress,
        [gameId]: { gameId, savedAt: new Date().toISOString(), state },
      },
    }));
  };

  const handleClearProgress = (gameId: string) => {
    updateArcade((prev) => {
      const next = { ...prev.savedProgress };
      delete next[gameId];
      return { ...prev, savedProgress: next };
    });
  };

  const handleSessionComplete = (payload: {
    game: ArcadeGameEntry;
    score: number;
    unit: 'pts' | 'moves' | 'catches' | 'sec';
    lowerIsBetter?: boolean;
    durationSeconds: number;
  }) => {
    const now = new Date().toISOString();
    updateArcade((prev) => {
      const nextHighScores = { ...prev.highScores };
      if (payload.unit !== 'sec' && payload.score > 0) {
        const existing = nextHighScores[payload.game.id];
        const isBetter =
          !existing ||
          (payload.lowerIsBetter
            ? payload.score < existing.bestScore
            : payload.score > existing.bestScore);
        if (isBetter) {
          nextHighScores[payload.game.id] = {
            gameId: payload.game.id,
            gameTitle: payload.game.title,
            bestScore: payload.score,
            unit: payload.unit,
            lowerIsBetter: payload.lowerIsBetter,
            achievedAt: now,
          };
        }
      }

      return {
        ...prev,
        highScores: nextHighScores,
        playHistory: [
          {
            id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
            gameId: payload.game.id,
            gameTitle: payload.game.title,
            category: payload.game.category,
            score: payload.score,
            unit: payload.unit,
            durationSeconds: payload.durationSeconds,
            playedAt: now,
          },
          ...prev.playHistory,
        ].slice(0, 60),
        totalSessionsPlayed: prev.totalSessionsPlayed + 1,
        totalPlaySeconds: prev.totalPlaySeconds + payload.durationSeconds,
      };
    });
  };

  const handleResetArcade = () => {
    setLaunchingGameId(null);
    setArcade(clearArcadeStorage());
    setConfirmReset(false);
    setActiveTab('library');
    onFeedback?.('Arcade data reset cleanly. All other Sriya’s World saves are untouched ♡');
  };

  const handleConnectPlatform = async (platformName: string) => {
    if (!ARCADE_OAUTH_API) {
      setPlatformNotice(
        `${platformName} requires an official OAuth / API backend (set VITE_ARCADE_OAUTH_URL). No fake connection will be simulated — you can still add built-in games or custom web game links anytime.`
      );
      return;
    }
    try {
      const res = await fetch(
        `${ARCADE_OAUTH_API.replace(/\/$/, '')}/connect?platform=${encodeURIComponent(
          platformName.toLowerCase()
        )}`,
        { credentials: 'include' }
      );
      if (!res.ok) throw new Error('Connection endpoint unavailable');
      const data = (await res.json()) as { authUrl?: string };
      if (data.authUrl) {
        window.open(data.authUrl, '_blank', 'noopener,noreferrer');
        setPlatformNotice(`Opened official ${platformName} authentication window.`);
      } else {
        setPlatformNotice(`${platformName} OAuth endpoint did not return a sign-in URL.`);
      }
    } catch {
      setPlatformNotice(`Could not reach ${platformName} OAuth service right now.`);
    }
  };

  const filteredLibrary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...arcade.libraryGames]
      .filter((g) => {
        if (categoryFilter !== 'All' && g.category !== categoryFilter) return false;
        if (favoritesOnly && !arcade.favoriteGameIds.includes(g.id)) return false;
        if (q && !`${g.title} ${g.description} ${g.category}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.title.localeCompare(b.title);
        if (sortBy === 'score') {
          const sa = arcade.highScores[a.id]?.bestScore ?? -1;
          const sb = arcade.highScores[b.id]?.bestScore ?? -1;
          return sb - sa;
        }
        return b.addedAt.localeCompare(a.addedAt);
      });
  }, [arcade.libraryGames, arcade.favoriteGameIds, arcade.highScores, search, categoryFilter, favoritesOnly, sortBy]);

  const launchingGame = arcade.libraryGames.find((g) => g.id === launchingGameId) ?? null;

  // If a game is currently launched, render the clean full launcher
  if (launchingGame) {
    return (
      <ArcadeGameLauncher
        game={launchingGame}
        savedProgress={arcade.savedProgress[launchingGame.id]}
        onSaveProgress={handleSaveProgress}
        onClearProgress={handleClearProgress}
        onSessionComplete={handleSessionComplete}
        onExit={() => setLaunchingGameId(null)}
      />
    );
  }

  const highScoreList = Object.values(arcade.highScores);
  const unlockedSet = new Set(arcade.unlockedAchievements.map((a) => a.id));

  return (
    <div className="space-y-4 text-xs text-[#303B60]">
      {/* Pastel Arcade Top Header */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#FFEBF4] via-[#F3E8FF] to-[#E6F4FF] border-2 border-white shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF6FAD] via-[#CDBBFF] to-[#75BDF5] text-white flex items-center justify-center shadow-sm">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-pixel text-xs sm:text-sm text-[#303B60]">
              SRIYA&apos;S PERSONAL ARCADE ♡
            </h3>
            <p className="text-[11px] text-[#54608C]">
              {arcade.libraryGames.length} game{arcade.libraryGames.length === 1 ? '' : 's'} in library ·{' '}
              {arcade.totalSessionsPlayed} real session{arcade.totalSessionsPlayed === 1 ? '' : 's'} played
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onOpenComputer && (
            <button
              type="button"
              onClick={onOpenComputer}
              className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white border border-[#D9EEFF] font-bold text-[10px] flex items-center gap-1"
            >
              <Monitor className="w-3.5 h-3.5 text-[#75BDF5]" /> Virtual PC
            </button>
          )}
          {onOpenMusic && (
            <button
              type="button"
              onClick={onOpenMusic}
              className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white border border-[#FF9FCB]/50 font-bold text-[10px] flex items-center gap-1"
            >
              <Music className="w-3.5 h-3.5 text-[#FF6FAD]" /> Lounge Music
            </button>
          )}
          {confirmReset ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetArcade}
                className="px-2.5 py-1.5 rounded-xl bg-[#E11D48] text-white font-bold text-[10px]"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1.5 rounded-xl bg-white text-[10px] font-bold"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/80 hover:bg-[#FFE4EC] border border-[#FF9FCB]/40 text-[#C81E68] font-bold text-[10px] flex items-center gap-1"
              title="Reset only Arcade data (never affects apartment, phone, or computer)"
            >
              <RotateCcw className="w-3 h-3" /> Reset Arcade
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['library', `🎮 My Library (${arcade.libraryGames.length})`],
            ['discover', '✨ Discover & Add Games'],
            ['records', `🏆 Scores & Achievements (${arcade.unlockedAchievements.length}/${ARCADE_ACHIEVEMENT_DEFS.length})`],
            ['history', `🕘 Play History (${arcade.playHistory.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-[11px] transition ${
              activeTab === id
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#9C83F0] text-white shadow-sm'
                : 'bg-white/95 border border-[#E6DAF6] text-[#303B60] hover:bg-[#FFF0F7]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: MY LIBRARY ==================== */}
      {activeTab === 'library' && (
        <>
          {arcade.libraryGames.length === 0 ? (
            /* CLEAN FIRST-TIME EMPTY STATE */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFF8FC] via-[#F7EFFF] to-[#E6F4FF] border-2 border-white shadow-md p-8 sm:p-10 text-center space-y-4"
            >
              {/* Subtle Pastel Pixel Decorations */}
              <span className="pointer-events-none absolute top-5 left-7 text-lg opacity-60 animate-pulse">
                ✦
              </span>
              <span className="pointer-events-none absolute top-8 right-10 text-base text-[#FF6FAD] opacity-65 animate-bounce">
                ♡
              </span>
              <span className="pointer-events-none absolute bottom-6 left-12 text-base text-[#75BDF5] opacity-60">
                ★
              </span>
              <span className="pointer-events-none absolute bottom-7 right-12 text-lg text-[#9C83F0] opacity-60 animate-pulse">
                ✦
              </span>

              <div className="mx-auto w-16 h-16 rounded-3xl bg-gradient-to-br from-[#FF9FCB] via-[#CDBBFF] to-[#A8D8FF] flex items-center justify-center text-white shadow-md border-2 border-white">
                <Gamepad2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="font-pixel text-sm sm:text-base text-[#303B60] tracking-wide">
                  WELCOME TO YOUR ARCADE ♡
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#6A4C93]">
                  Your gaming corner is ready. Let the fun begin!
                </p>
                <p className="text-[11px] text-[#6A739C] pt-1">
                  No games have been added yet. Discover playable arcade games or add your own custom web game to build your personal collection.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('discover')}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] via-[#C084FC] to-[#75BDF5] text-white font-pixel text-[10px] shadow-md hover:brightness-105 transition flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> Discover &amp; Add Games
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {/* Search, Category & Favorites Bar */}
              <div className="p-3 rounded-2xl bg-white/95 border border-[#E6DAF6] flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your games..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6]"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        categoryFilter === cat
                          ? 'bg-[#303B60] text-white'
                          : 'bg-[#F7EFFF] text-[#54608C]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setFavoritesOnly((v) => !v)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 ${
                    favoritesOnly
                      ? 'bg-[#FF6FAD] text-white'
                      : 'bg-[#FFF0F7] text-[#C81E68] border border-[#FF9FCB]/40'
                  }`}
                >
                  <Heart className="w-3 h-3" fill={favoritesOnly ? 'currentColor' : 'none'} />{' '}
                  Favorites
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'name' | 'score')}
                  className="px-2 py-1 rounded-xl bg-[#F7EFFF] text-[10px] font-bold"
                >
                  <option value="recent">Sort: Recently Added</option>
                  <option value="name">Sort: Name</option>
                  <option value="score">Sort: High Score</option>
                </select>
              </div>

              {/* Library Cards */}
              {filteredLibrary.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/90 border border-dashed border-[#CDBBFF] text-center text-[#6A739C]">
                  No games in your library match that search or filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredLibrary.map((game) => {
                    const isFav = arcade.favoriteGameIds.includes(game.id);
                    const high = arcade.highScores[game.id];
                    const hasSaved = Boolean(arcade.savedProgress[game.id]);
                    return (
                      <div
                        key={game.id}
                        className="rounded-2xl bg-white border border-[#E6DAF6] shadow-sm p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {game.coverDataUrl ? (
                                <img
                                  src={game.coverDataUrl}
                                  alt={game.title}
                                  className="w-11 h-11 rounded-xl object-cover border border-[#FF9FCB]"
                                />
                              ) : (
                                <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FFEBF4] via-[#F3E8FF] to-[#E6F4FF] flex items-center justify-center text-xl shrink-0">
                                  {game.icon}
                                </span>
                              )}
                              <div className="min-w-0">
                                <h4 className="font-bold text-xs truncate">{game.title}</h4>
                                <span className="inline-block px-1.5 py-0.5 rounded bg-[#F7EFFF] text-[#6A4C93] text-[9px] font-bold">
                                  {game.category}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(game.id)}
                              className={`p-1.5 rounded-lg ${
                                isFav ? 'text-[#E11D48] bg-[#FFF0F7]' : 'text-[#8D96B8] hover:bg-[#F7EFFF]'
                              }`}
                              title="Toggle favorite"
                            >
                              <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <p className="text-[11px] text-[#54608C] leading-snug">
                            {game.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                            {high ? (
                              <span className="px-2 py-0.5 rounded-lg bg-[#FFF7D6] text-[#9A5B00] flex items-center gap-1">
                                <Trophy className="w-3 h-3" /> Best: {high.bestScore} {high.unit}
                              </span>
                            ) : (
                              <span className="text-[#8D96B8]">No score recorded yet</span>
                            )}
                            {hasSaved && (
                              <span className="px-2 py-0.5 rounded-lg bg-[#E6F7F0] text-[#147A55]">
                                Saved Progress ✓
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-2 border-t border-[#F1E8FA]">
                          <button
                            type="button"
                            onClick={() => setLaunchingGameId(game.id)}
                            className="flex-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] flex items-center justify-center gap-1 shadow-sm"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            {hasSaved ? 'Resume Game' : 'Play Game'}
                          </button>

                          {confirmRemoveId === game.id ? (
                            <button
                              type="button"
                              onClick={() => removeGameFromLibrary(game.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-[#E11D48] text-white font-bold text-[10px]"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(game.id)}
                              className="p-1.5 rounded-xl bg-[#FFF0F7] hover:bg-[#FFE4EC] text-[#FF6FAD]"
                              title="Remove from library"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ==================== TAB 2: DISCOVER & ADD GAMES ==================== */}
      {activeTab === 'discover' && (
        <div className="space-y-4">
          {/* Playable Built-In Engines Catalog (Opt-In Only!) */}
          <div className="p-4 rounded-2xl bg-white/95 border border-[#CDBBFF] space-y-3">
            <div>
              <h3 className="font-pixel text-[11px] text-[#7B5FD3]">
                PLAYABLE MINI-GAME ENGINES (OPT-IN)
              </h3>
              <p className="text-[11px] text-[#6A739C] mt-0.5">
                Nothing is preloaded automatically — choose the games you want to install into your personal arcade library.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {DISCOVERABLE_PLAYABLE_GAMES.map((spec) => {
                const installed = arcade.libraryGames.some(
                  (g) => g.id === `builtin-${spec.engineId}`
                );
                return (
                  <div
                    key={spec.engineId}
                    className="p-3 rounded-2xl bg-[#FFFDFB] border border-[#EFE6F7] flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs">
                          {spec.icon} {spec.title}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#E6F4FF] text-[#2563EB] text-[9px] font-bold">
                          {spec.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#54608C]">{spec.description}</p>
                      <p className="text-[10px] text-[#8D96B8]">{spec.controlsHint}</p>
                    </div>

                    {installed ? (
                      <div className="flex gap-1.5">
                        <span className="flex-1 py-1.5 rounded-xl bg-[#E6F7F0] text-[#147A55] font-bold text-[10px] flex items-center justify-center gap-1">
                          <Check className="w-3.5 h-3.5" /> In Your Library
                        </span>
                        <button
                          type="button"
                          onClick={() => setLaunchingGameId(`builtin-${spec.engineId}`)}
                          className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-bold text-[10px]"
                        >
                          Play
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addBuiltInGame(spec.engineId)}
                        className="w-full py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#9C83F0] text-white font-bold text-[10px] flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add to My Arcade
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Custom Web Game Form */}
          <form
            onSubmit={handleAddCustomGame}
            className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 space-y-2.5"
          >
            <div className="flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#FF6FAD]" />
              <h3 className="font-pixel text-[11px] text-[#FF6FAD]">ADD CUSTOM WEB GAME</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Game title..."
                className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ArcadeCategory)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] font-bold"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="Web game URL (https://...)"
                className="px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={customDesc}
                onChange={(e) => setCustomDesc(e.target.value)}
                placeholder="Short note or description (optional)..."
                className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6]"
              />
              <label className="px-3 py-1.5 rounded-xl bg-[#E6F4FF] hover:bg-[#D4E9FF] font-bold text-[10px] cursor-pointer flex items-center gap-1">
                <ImagePlus className="w-3.5 h-3.5" />
                {customCover ? 'Cover ✓' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => setCustomCover(String(reader.result || ''));
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Custom Game
              </button>
            </div>
            {customError && <p className="text-[11px] font-bold text-[#E11D48]">{customError}</p>}
          </form>

          {/* Honest External Gaming Platforms Integration */}
          <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-pixel text-[11px] text-[#3B82C4]">
                  EXTERNAL GAMING PLATFORMS
                </h3>
                <p className="text-[11px] text-[#6A739C]">
                  Connect external platforms only through genuine OAuth/API sign-in (never simulated).
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F1E8FA] text-[#54608C] font-bold text-[10px]">
                0 Connected
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { name: 'itch.io', url: 'https://itch.io/games/free/platform-web' },
                { name: 'Steam', url: 'https://store.steampowered.com/' },
              ].map((plat) => (
                <div
                  key={plat.name}
                  className="flex items-center gap-1.5 p-2 rounded-xl bg-[#F7FBFF] border border-[#D9EEFF]"
                >
                  <span className="font-bold text-xs px-1">{plat.name}</span>
                  <span className="text-[10px] text-[#8D96B8]">Not connected</span>
                  <button
                    type="button"
                    onClick={() => void handleConnectPlatform(plat.name)}
                    className="px-2.5 py-1 rounded-lg bg-[#303B60] text-white font-bold text-[10px]"
                  >
                    Connect
                  </button>
                  <a
                    href={plat.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-[#3B82C4] hover:underline"
                    title={`Visit ${plat.name}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>

            {platformNotice && (
              <p className="text-[11px] font-semibold text-[#9A5B00] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 rounded-xl">
                {platformNotice}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: REAL HIGH SCORES & ACHIEVEMENTS ==================== */}
      {activeTab === 'records' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Personal High Scores */}
          <div className="p-4 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 space-y-3">
            <h3 className="font-pixel text-[11px] text-[#FF6FAD] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" /> PERSONAL HIGH SCORES
            </h3>
            {highScoreList.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-2xl bg-[#FFF8FC] border border-dashed border-[#E6C9EC] text-[#6A739C]">
                <p className="font-bold text-[#303B60] mb-1">No high scores recorded yet ♡</p>
                <p className="text-[11px]">
                  Play any game in your library — only real scores from your gameplay appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {highScoreList.map((rec) => (
                  <div
                    key={rec.gameId}
                    className="p-2.5 rounded-xl bg-[#FFFDF9] border border-[#EFE6F7] flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold">{rec.gameTitle}</p>
                      <p className="text-[10px] text-[#8D96B8]">
                        {new Date(rec.achievedAt).toLocaleString()}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-[#FFF3D6] text-[#9A5B00] font-pixel text-[10px]">
                      {rec.bestScore} {rec.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Real Gameplay Achievements */}
          <div className="p-4 rounded-2xl bg-white/95 border border-[#CDBBFF] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-[11px] text-[#7B5FD3]">ARCADE ACHIEVEMENTS</h3>
              <span className="text-[10px] font-bold text-[#6A739C]">
                {arcade.unlockedAchievements.length} / {ARCADE_ACHIEVEMENT_DEFS.length} Unlocked
              </span>
            </div>
            <div className="space-y-2">
              {ARCADE_ACHIEVEMENT_DEFS.map((def) => {
                const unlock = arcade.unlockedAchievements.find((u) => u.id === def.id);
                const isUnlocked = unlockedSet.has(def.id);
                return (
                  <div
                    key={def.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                      isUnlocked
                        ? 'bg-[#E6F7F0] border-[#7CE0B8]'
                        : 'bg-[#F9F7FC] border-[#EFE6F7] opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{isUnlocked ? def.icon : '🔒'}</span>
                      <div>
                        <p className="font-bold">{def.title}</p>
                        <p className="text-[10px] text-[#54608C]">{def.description}</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold shrink-0">
                      {unlock ? new Date(unlock.unlockedAt).toLocaleDateString() : 'Locked'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: REAL PLAY HISTORY ==================== */}
      {activeTab === 'history' && (
        <div className="p-4 rounded-2xl bg-white/95 border border-[#A8D8FF] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-[11px] text-[#3B82C4] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> REAL PLAY HISTORY
            </h3>
            <span className="text-[10px] font-bold text-[#6A739C]">
              Total time: {Math.floor(arcade.totalPlaySeconds / 60)}m {arcade.totalPlaySeconds % 60}s
            </span>
          </div>

          {arcade.playHistory.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-2xl bg-[#F4FAFF] border border-dashed border-[#B7DBFF] text-[#54608C]">
              <p className="font-bold text-[#303B60] mb-1">No play sessions yet.</p>
              <p className="text-[11px]">
                Your completed gameplay sessions and durations will be recorded here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {arcade.playHistory.map((sess) => (
                <div
                  key={sess.id}
                  className="p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D9EEFF] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold">
                      {sess.gameTitle}{' '}
                      <span className="text-[10px] font-normal text-[#6A739C]">
                        ({sess.category})
                      </span>
                    </p>
                    <p className="text-[10px] text-[#6A739C]">
                      {new Date(sess.playedAt).toLocaleString()} · {sess.durationSeconds}s played
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-white border border-[#D9EEFF] font-bold text-[10px]">
                    {sess.score} {sess.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

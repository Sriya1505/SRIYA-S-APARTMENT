import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useWorld } from '../world/WorldContext';
import {
  DEFAULT_AUDIO_STATE,
  SOUND_MODES,
  SoundModeId,
  SurroundAudioState,
} from './SurroundSoundSystem';

export const THEATRE_STORAGE_KEY = 'sriyas-world-theatre-v1';

export type CinemaLightingModeId = 'movie' | 'romantic' | 'gaming' | 'cozy' | 'cleaning';
export type SeatingArrangementId = 'solo' | 'duo' | 'group';
export type MovieNightPresetId =
  | 'solo-movie'
  | 'cozy-relax'
  | 'weekend-marathon'
  | 'dessert-movie'
  | 'gaming-night'
  | 'music-relax';

export type TheatreModalTab =
  | 'cinema'
  | 'youtube'
  | 'seating-lighting'
  | 'snacks'
  | 'gaming'
  | 'movie-night';

export interface YouTubeVideoItem {
  videoId: string;
  title: string;
  channel: string;
  category?: string;
  durationLabel?: string;
  thumbnailUrl?: string;
}

export interface WatchHistoryEntry {
  videoId: string;
  title: string;
  channel: string;
  watchedAt: string;
}

export interface CinemaSnackItem {
  id: string;
  name: string;
  emoji: string;
  kind: 'snack' | 'drink';
  color: string;
  kitchenLink?: string;
  description: string;
}

export const CINEMA_SNACK_CATALOG: CinemaSnackItem[] = [
  { id: 'butter-popcorn', name: 'Warm Butter Popcorn Bucket', emoji: '🍿', kind: 'snack', color: '#FFF3B0', kitchenLink: 'Butter', description: 'Freshly popped theater popcorn in a striped pastel bucket.' },
  { id: 'caramel-popcorn', name: 'Caramel Pink Popcorn', emoji: '🍿', kind: 'snack', color: '#FFB8DC', kitchenLink: 'Sugar', description: 'Sweet crunchy caramel-glazed popcorn.' },
  { id: 'cheesy-nachos', name: 'Crispy Cheesy Nachos', emoji: '🧀', kind: 'snack', color: '#FDE047', kitchenLink: 'Cheese', description: 'Warm tortilla chips with melted cheddar & mild salsa.' },
  { id: 'kettle-chips', name: 'Sea-Salt Kettle Chips', emoji: '🥔', kind: 'snack', color: '#FDBA74', description: 'Crunchy golden potato chips.' },
  { id: 'choc-cookies', name: 'Warm Choco-Chip Cookies', emoji: '🍪', kind: 'snack', color: '#D6A47C', kitchenLink: 'Flour', description: 'Soft-baked chocolate chunk cookies.' },
  { id: 'milk-chocolate', name: 'Pastel Strawberry Chocolate', emoji: '🍫', kind: 'snack', color: '#FF9FCB', description: 'Velvety pink chocolate squares.' },
  { id: 'candy-jar', name: 'Peach & Berry Gummy Mix', emoji: '🍬', kind: 'snack', color: '#CDBBFF', description: 'Sweet gummy bears & pastel sour ribbons from the candy jar.' },
  { id: 'sparkling-soda', name: 'Iced Cherry Cola', emoji: '🥤', kind: 'drink', color: '#FF6FAD', description: 'Chilled sparkling soda with striped straw.' },
  { id: 'mango-juice', name: 'Fresh Peach & Berry Juice', emoji: '🧃', kind: 'drink', color: '#FDBA74', kitchenLink: 'Strawberries', description: 'Cold-pressed fruit juice from the mini fridge.' },
  { id: 'chilled-water', name: 'Chilled Mineral Water', emoji: '💧', kind: 'drink', color: '#A8D8FF', description: 'Refreshing cold bottle of pure water.' },
];

/**
 * Converts an ISO-8601 YouTube Data API v3 duration string (e.g. "PT1H2M5S" or "PT10M34S")
 * into a clean human-readable timestamp ("1:02:05" or "10:34").
 */
export function formatYouTubeIsoDuration(iso?: string): string | undefined {
  if (!iso) return undefined;
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return undefined;
  const h = Number(match[1] ?? 0);
  const m = Number(match[2] ?? 0);
  const s = Number(match[3] ?? 0);
  if (h === 0 && m === 0 && s === 0) return undefined;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const LIGHTING_MODES: {
  id: CinemaLightingModeId;
  label: string;
  emoji: string;
  ambientDim: boolean;
  ledPrimary: string;
  ledSecondary: string;
  wallGlow: string;
  description: string;
}[] = [
  {
    id: 'movie',
    label: 'Movie Mode',
    emoji: '🎬',
    ambientDim: true,
    ledPrimary: '#FF6FAD',
    ledSecondary: '#75BDF5',
    wallGlow: 'rgba(117, 189, 245, 0.24)',
    description: 'Lights dim deep dark while the 4K screen glow & floor pathway shine.',
  },
  {
    id: 'romantic',
    label: 'Romantic Mode',
    emoji: '🌸',
    ambientDim: true,
    ledPrimary: '#FF9FCB',
    ledSecondary: '#CDBBFF',
    wallGlow: 'rgba(255, 159, 203, 0.3)',
    description: 'Warm blush pink and soft lavender ambient cinema glow.',
  },
  {
    id: 'gaming',
    label: 'Gaming RGB',
    emoji: '🎮',
    ambientDim: true,
    ledPrimary: '#A855F7',
    ledSecondary: '#38BDF8',
    wallGlow: 'rgba(168, 85, 247, 0.28)',
    description: 'Vibrant neon purple, cyan & pink RGB lighting for gaming nights.',
  },
  {
    id: 'cozy',
    label: 'Cozy Lounge',
    emoji: '🕯️',
    ambientDim: false,
    ledPrimary: '#FDE68A',
    ledSecondary: '#FFB8DC',
    wallGlow: 'rgba(253, 230, 138, 0.22)',
    description: 'Soft warm golden ceiling glow with twinkling star lights.',
  },
  {
    id: 'cleaning',
    label: 'Cleaning Bright',
    emoji: '☀️',
    ambientDim: false,
    ledPrimary: '#FFFFFF',
    ledSecondary: '#D9EEFF',
    wallGlow: 'rgba(255, 255, 255, 0.2)',
    description: 'Full room brightness so every corner of the cinema is crystal clear.',
  },
];

export const SEATING_ARRANGEMENTS: {
  id: SeatingArrangementId;
  label: string;
  emoji: string;
  description: string;
}[] = [
  { id: 'solo', label: 'Solo VIP Recliner', emoji: '🛋️', description: 'Center plush motorized recliner with footrest, snack table & bean bag.' },
  { id: 'duo', label: 'Two-Person Cozy', emoji: '💕', description: 'Side-by-side pink & lavender recliners with shared snack table & blankets.' },
  { id: 'group', label: 'Group Movie Night', emoji: '🍿', description: 'Full 3-seat cinema sofa, side recliners, bean bags & cozy throws.' },
];

export const SOFA_COLOR_OPTIONS = [
  { id: 'blush-pink', label: 'Blush Pink Velvet', body: '#FF9FCB', accent: '#FFE6F2' },
  { id: 'dream-lavender', label: 'Dream Lavender', body: '#CDBBFF', accent: '#EFE6FF' },
  { id: 'baby-blue', label: 'Baby-Blue Cloud', body: '#9BD5FF', accent: '#E6F4FF' },
  { id: 'midnight-plum', label: 'Midnight Plum', body: '#5A4A8A', accent: '#CDBBFF' },
  { id: 'cream-boucle', label: 'Cream Bouclé', body: '#FFF4EC', accent: '#FF9FCB' },
] as const;

export const MOVIE_NIGHT_PRESETS: {
  id: MovieNightPresetId;
  label: string;
  emoji: string;
  lightingMode: CinemaLightingModeId;
  seating: SeatingArrangementId;
  soundMode: SoundModeId;
  recommendedSnacks: string[];
  description: string;
}[] = [
  {
    id: 'solo-movie',
    label: 'Solo Movie Night',
    emoji: '🎬',
    lightingMode: 'movie',
    seating: 'solo',
    soundMode: 'cinema',
    recommendedSnacks: ['butter-popcorn', 'sparkling-soda'],
    description: 'Center VIP recliner, dimmed Movie Mode, warm butter popcorn & iced cola.',
  },
  {
    id: 'cozy-relax',
    label: 'Cozy Relaxation Night',
    emoji: '☁️',
    lightingMode: 'cozy',
    seating: 'duo',
    soundMode: 'night',
    recommendedSnacks: ['choc-cookies', 'chilled-water'],
    description: 'Warm golden lighting, soft blankets, warm cookies & soothing lo-fi or rain.',
  },
  {
    id: 'weekend-marathon',
    label: 'Weekend Movie Marathon',
    emoji: '🍿',
    lightingMode: 'movie',
    seating: 'group',
    soundMode: 'cinema',
    recommendedSnacks: ['butter-popcorn', 'cheesy-nachos', 'sparkling-soda'],
    description: 'Full cinema seating, auto-dim screen, popcorn & nachos for back-to-back films.',
  },
  {
    id: 'dessert-movie',
    label: 'Dessert & Movie Night',
    emoji: '🍓',
    lightingMode: 'romantic',
    seating: 'duo',
    soundMode: 'cinema',
    recommendedSnacks: ['caramel-popcorn', 'milk-chocolate', 'candy-jar', 'mango-juice'],
    description: 'Blush-pink romantic glow, caramel popcorn, strawberry chocolate & fruit juice.',
  },
  {
    id: 'gaming-night',
    label: 'RGB Gaming Night',
    emoji: '🎮',
    lightingMode: 'gaming',
    seating: 'solo',
    soundMode: 'gaming',
    recommendedSnacks: ['kettle-chips', 'sparkling-soda'],
    description: 'Neon RGB lights, Gaming sound mode, kettle chips & arcade mini-game tournament.',
  },
  {
    id: 'music-relax',
    label: 'Music & Relaxation Session',
    emoji: '🎵',
    lightingMode: 'romantic',
    seating: 'duo',
    soundMode: 'music',
    recommendedSnacks: ['choc-cookies', 'mango-juice'],
    description: 'Lavender neon accents, Music Lounge audio & live lo-fi/jazz streams on screen.',
  },
];

/**
 * Extracts & validates an official 11-character YouTube Video ID from any supported YouTube URL or raw ID.
 */
export function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function getOfficialYouTubeThumb(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function getOfficialYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export interface PersistedTheatreState {
  screenPowerOn: boolean;
  selectedVideo: YouTubeVideoItem | null;
  watchHistory: WatchHistoryEntry[]; // Starts empty — ONLY videos genuinely watched!
  savedVideos: YouTubeVideoItem[];
  lightingMode: CinemaLightingModeId;
  autoDimOnPlayback: boolean;
  starCeilingOn: boolean;
  seatingArrangement: SeatingArrangementId;
  sofaColorId: (typeof SOFA_COLOR_OPTIONS)[number]['id'];
  cushionColor: string;
  activeSeatIndex: number | null;
  reclined: boolean;
  audio: SurroundAudioState;
  traySnacks: { snackId: string; bitesLeft: number }[];
  activeMovieNight: MovieNightPresetId | null;
  starCatcherBest: number;
  memoryMatchBestMoves: number | null;
}

const DEFAULT_THEATRE_STATE: PersistedTheatreState = {
  screenPowerOn: true,
  selectedVideo: null,
  watchHistory: [],
  savedVideos: [],
  lightingMode: 'movie',
  autoDimOnPlayback: true,
  starCeilingOn: true,
  seatingArrangement: 'group',
  sofaColorId: 'blush-pink',
  cushionColor: '#A8D8FF',
  activeSeatIndex: null,
  reclined: false,
  audio: DEFAULT_AUDIO_STATE,
  traySnacks: [],
  activeMovieNight: null,
  starCatcherBest: 0,
  memoryMatchBestMoves: null,
};

function loadTheatreState(): PersistedTheatreState {
  try {
    const raw = window.localStorage.getItem(THEATRE_STORAGE_KEY);
    if (!raw) return DEFAULT_THEATRE_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedTheatreState>;
    return {
      ...DEFAULT_THEATRE_STATE,
      ...parsed,
      audio: { ...DEFAULT_AUDIO_STATE, ...(parsed.audio ?? {}) },
      watchHistory: Array.isArray(parsed.watchHistory) ? parsed.watchHistory : [],
      savedVideos: Array.isArray(parsed.savedVideos) ? parsed.savedVideos : [],
      traySnacks: Array.isArray(parsed.traySnacks) ? parsed.traySnacks : [],
    };
  } catch {
    return DEFAULT_THEATRE_STATE;
  }
}

export interface LivePlaybackTelemetry {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  errorCode: number | null;
  errorMessage: string | null;
}

interface TheatreContextValue {
  theatre: PersistedTheatreState;
  activeTab: TheatreModalTab;
  setActiveTab: (tab: TheatreModalTab) => void;
  remoteOpen: boolean;
  setRemoteOpen: (open: boolean) => void;
  playback: LivePlaybackTelemetry;
  setPlayback: React.Dispatch<React.SetStateAction<LivePlaybackTelemetry>>;
  // Player command trigger bus (consumed by YouTubePlayer.tsx)
  playerCommand: { type: 'play' | 'pause' | 'toggle' | 'seek' | 'seekBy' | 'fullscreen'; value?: number; seq: number } | null;
  sendPlayerCommand: (type: 'play' | 'pause' | 'toggle' | 'seek' | 'seekBy' | 'fullscreen', value?: number) => void;
  // Screen & Video actions
  toggleScreenPower: () => void;
  selectVideoToPlay: (video: YouTubeVideoItem) => void;
  clearSelectedVideo: () => void;
  toggleSaveVideo: (video: YouTubeVideoItem) => void;
  removeWatchHistoryItem: (videoId: string) => void;
  clearWatchHistory: () => void;
  // Lighting & Smart Home sync
  setLightingMode: (mode: CinemaLightingModeId) => void;
  cycleLightingMode: () => void;
  toggleAutoDimOnPlayback: () => void;
  toggleStarCeiling: () => void;
  // Seating & Customization
  setSeatingArrangement: (arrangement: SeatingArrangementId) => void;
  setSofaColorId: (id: PersistedTheatreState['sofaColorId']) => void;
  setCushionColor: (color: string) => void;
  sitInCinemaSeat: (seatIdx: number, recline?: boolean) => void;
  toggleRecline: () => void;
  standUpFromCinema: () => void;
  // Audio
  setVolume: (vol: number) => void;
  adjustVolume: (delta: number) => void;
  toggleMute: () => void;
  toggleSpeakers: () => void;
  toggleWirelessHeadphones: () => void;
  setSoundMode: (mode: SoundModeId) => void;
  setBassLevel: (bass: number) => void;
  // Snack bar
  addSnackToTray: (snackId: string) => void;
  consumeTraySnack: (snackId: string) => { finished: boolean; snackName: string; kind: 'snack' | 'drink' };
  refillAllTrayDrinks: () => void;
  clearSnackTray: () => void;
  // Movie Night & Gaming
  startMovieNightPreset: (presetId: MovieNightPresetId) => void;
  endMovieNightSession: () => void;
  recordStarCatcherScore: (score: number) => void;
  recordMemoryMatchWin: (moves: number) => void;
}

const TheatreContext = createContext<TheatreContextValue | null>(null);

export const TheatreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();
  const { smartMode, projectorOn, toggleProjector, makePopcorn, setSmartMode } = useWorld();

  const [theatre, setTheatre] = useState<PersistedTheatreState>(loadTheatreState);
  const [activeTab, setActiveTab] = useState<TheatreModalTab>('youtube');
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [playback, setPlayback] = useState<LivePlaybackTelemetry>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    errorCode: null,
    errorMessage: null,
  });
  const [playerCommand, setPlayerCommand] = useState<{
    type: 'play' | 'pause' | 'toggle' | 'seek' | 'seekBy' | 'fullscreen';
    value?: number;
    seq: number;
  } | null>(null);

  // Persist user preferences & cinema state
  useEffect(() => {
    try {
      window.localStorage.setItem(THEATRE_STORAGE_KEY, JSON.stringify(theatre));
    } catch {
      // ignore storage quota errors
    }
  }, [theatre]);

  // Synchronize Smart Home mode changes into Theatre lighting automatically
  useEffect(() => {
    if (smartMode === 'movie') {
      setTheatre((prev) => (prev.lightingMode === 'movie' ? prev : { ...prev, lightingMode: 'movie' }));
    } else if (smartMode === 'study') {
      setTheatre((prev) => (prev.lightingMode === 'gaming' ? prev : { ...prev, lightingMode: 'gaming' }));
    } else if (smartMode === 'morning') {
      setTheatre((prev) => (prev.lightingMode === 'cleaning' ? prev : { ...prev, lightingMode: 'cleaning' }));
    } else if (smartMode === 'relax' || smartMode === 'night') {
      setTheatre((prev) => (prev.lightingMode === 'cozy' ? prev : { ...prev, lightingMode: 'cozy' }));
    }
  }, [smartMode]);

  const sendPlayerCommand = useCallback(
    (type: 'play' | 'pause' | 'toggle' | 'seek' | 'seekBy' | 'fullscreen', value?: number) => {
      playTransientAnim('USING_REMOTE', 700);
      setPlayerCommand({ type, value, seq: Date.now() + Math.random() });
    },
    [playTransientAnim]
  );

  const toggleScreenPower = useCallback(() => {
    playTransientAnim('USING_REMOTE', 800);
    setTheatre((prev) => {
      const nextOn = !prev.screenPowerOn;
      if (nextOn !== projectorOn) toggleProjector();
      return { ...prev, screenPowerOn: nextOn };
    });
  }, [playTransientAnim, projectorOn, toggleProjector]);

  const selectVideoToPlay = useCallback(
    (video: YouTubeVideoItem) => {
      playTransientAnim('USING_REMOTE', 900);
      if (!projectorOn) toggleProjector();
      setPlayback({
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        errorCode: null,
        errorMessage: null,
      });
      setTheatre((prev) => {
        const entry: WatchHistoryEntry = {
          videoId: video.videoId,
          title: video.title,
          channel: video.channel,
          watchedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        const deduped = [entry, ...prev.watchHistory.filter((h) => h.videoId !== video.videoId)].slice(0, 20);
        return {
          ...prev,
          screenPowerOn: true,
          selectedVideo: video,
          watchHistory: deduped,
          lightingMode: prev.autoDimOnPlayback ? 'movie' : prev.lightingMode,
        };
      });
      setActiveTab('cinema');
    },
    [playTransientAnim, projectorOn, toggleProjector]
  );

  const clearSelectedVideo = useCallback(() => {
    setPlayback({ isPlaying: false, currentTime: 0, duration: 0, errorCode: null, errorMessage: null });
    setTheatre((prev) => ({ ...prev, selectedVideo: null }));
  }, []);

  const toggleSaveVideo = useCallback((video: YouTubeVideoItem) => {
    setTheatre((prev) => {
      const exists = prev.savedVideos.some((v) => v.videoId === video.videoId);
      return {
        ...prev,
        savedVideos: exists
          ? prev.savedVideos.filter((v) => v.videoId !== video.videoId)
          : [video, ...prev.savedVideos].slice(0, 30),
      };
    });
  }, []);

  const removeWatchHistoryItem = useCallback((videoId: string) => {
    setTheatre((prev) => ({
      ...prev,
      watchHistory: prev.watchHistory.filter((h) => h.videoId !== videoId),
    }));
  }, []);

  const clearWatchHistory = useCallback(() => {
    setTheatre((prev) => ({ ...prev, watchHistory: [] }));
  }, []);

  const setLightingMode = useCallback(
    (mode: CinemaLightingModeId) => {
      playTransientAnim('USING_REMOTE', 650);
      setTheatre((prev) => ({ ...prev, lightingMode: mode }));
      if (mode === 'movie') setSmartMode('movie');
      else if (mode === 'cozy' || mode === 'romantic') setSmartMode('relax');
    },
    [playTransientAnim, setSmartMode]
  );

  const cycleLightingMode = useCallback(() => {
    const order: CinemaLightingModeId[] = ['movie', 'romantic', 'gaming', 'cozy', 'cleaning'];
    setTheatre((prev) => {
      const next = order[(order.indexOf(prev.lightingMode) + 1) % order.length];
      return { ...prev, lightingMode: next };
    });
    playTransientAnim('USING_REMOTE', 600);
  }, [playTransientAnim]);

  const toggleAutoDimOnPlayback = useCallback(() => {
    setTheatre((prev) => ({ ...prev, autoDimOnPlayback: !prev.autoDimOnPlayback }));
  }, []);

  const toggleStarCeiling = useCallback(() => {
    setTheatre((prev) => ({ ...prev, starCeilingOn: !prev.starCeilingOn }));
  }, []);

  const setSeatingArrangement = useCallback((arrangement: SeatingArrangementId) => {
    setTheatre((prev) => ({ ...prev, seatingArrangement: arrangement }));
  }, []);

  const setSofaColorId = useCallback((sofaColorId: PersistedTheatreState['sofaColorId']) => {
    setTheatre((prev) => ({ ...prev, sofaColorId }));
  }, []);

  const setCushionColor = useCallback((cushionColor: string) => {
    setTheatre((prev) => ({ ...prev, cushionColor }));
  }, []);

  const sitInCinemaSeat = useCallback(
    (seatIdx: number, recline = false) => {
      playTransientAnim(recline ? 'RECLINING' : 'SITTING', 1600);
      setTheatre((prev) => ({ ...prev, activeSeatIndex: seatIdx, reclined: recline }));
    },
    [playTransientAnim]
  );

  const toggleRecline = useCallback(() => {
    setTheatre((prev) => {
      const next = !prev.reclined;
      playTransientAnim(next ? 'RECLINING' : 'SITTING', 1600);
      return { ...prev, reclined: next };
    });
  }, [playTransientAnim]);

  const standUpFromCinema = useCallback(() => {
    setTheatre((prev) => ({ ...prev, activeSeatIndex: null, reclined: false }));
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(vol)));
    setTheatre((prev) => ({
      ...prev,
      audio: { ...prev.audio, volume: clamped, muted: clamped === 0 ? true : false },
    }));
  }, []);

  const adjustVolume = useCallback((delta: number) => {
    setTheatre((prev) => {
      const next = Math.max(0, Math.min(100, prev.audio.volume + delta));
      return { ...prev, audio: { ...prev.audio, volume: next, muted: next === 0 } };
    });
  }, []);

  const toggleMute = useCallback(() => {
    playTransientAnim('USING_REMOTE', 500);
    setTheatre((prev) => ({
      ...prev,
      audio: { ...prev.audio, muted: !prev.audio.muted },
    }));
  }, [playTransientAnim]);

  const toggleSpeakers = useCallback(() => {
    setTheatre((prev) => ({
      ...prev,
      audio: { ...prev.audio, speakersOn: !prev.audio.speakersOn },
    }));
  }, []);

  const toggleWirelessHeadphones = useCallback(() => {
    setTheatre((prev) => ({
      ...prev,
      audio: { ...prev.audio, wirelessHeadphonesOn: !prev.audio.wirelessHeadphonesOn },
    }));
  }, []);

  const setSoundMode = useCallback((mode: SoundModeId) => {
    const def = SOUND_MODES.find((m) => m.id === mode);
    setTheatre((prev) => ({
      ...prev,
      audio: {
        ...prev.audio,
        soundMode: mode,
        volume: def ? def.recommendedVolume : prev.audio.volume,
        bassLevel: def ? def.bassLevel : prev.audio.bassLevel,
      },
    }));
  }, []);

  const setBassLevel = useCallback((bass: number) => {
    setTheatre((prev) => ({
      ...prev,
      audio: { ...prev.audio, bassLevel: Math.max(0, Math.min(100, Math.round(bass))) },
    }));
  }, []);

  const addSnackToTray = useCallback(
    (snackId: string) => {
      if (snackId.includes('popcorn')) makePopcorn();
      playTransientAnim('INTERACTING', 800);
      setTheatre((prev) => {
        const existing = prev.traySnacks.find((s) => s.snackId === snackId);
        if (existing) {
          return {
            ...prev,
            traySnacks: prev.traySnacks.map((s) =>
              s.snackId === snackId ? { ...s, bitesLeft: 4 } : s
            ),
          };
        }
        return {
          ...prev,
          traySnacks: [...prev.traySnacks, { snackId, bitesLeft: 4 }].slice(0, 6),
        };
      });
    },
    [makePopcorn, playTransientAnim]
  );

  const consumeTraySnack = useCallback(
    (snackId: string) => {
      const def = CINEMA_SNACK_CATALOG.find((s) => s.id === snackId);
      const kind = def?.kind ?? 'snack';
      playTransientAnim(kind === 'drink' ? 'DRINKING' : 'EATING_POPCORN', 1500);
      let finished = false;
      setTheatre((prev) => {
        const updated = prev.traySnacks
          .map((s) => {
            if (s.snackId !== snackId) return s;
            const nextBites = s.bitesLeft - 1;
            if (nextBites <= 0) finished = true;
            return { ...s, bitesLeft: nextBites };
          })
          .filter((s) => s.bitesLeft > 0);
        return { ...prev, traySnacks: updated };
      });
      return { finished, snackName: def?.name ?? 'Snack', kind };
    },
    [playTransientAnim]
  );

  const refillAllTrayDrinks = useCallback(() => {
    playTransientAnim('INTERACTING', 700);
    setTheatre((prev) => ({
      ...prev,
      traySnacks: prev.traySnacks.map((s) => {
        const def = CINEMA_SNACK_CATALOG.find((c) => c.id === s.snackId);
        return def?.kind === 'drink' ? { ...s, bitesLeft: 4 } : s;
      }),
    }));
  }, [playTransientAnim]);

  const clearSnackTray = useCallback(() => {
    setTheatre((prev) => ({ ...prev, traySnacks: [] }));
  }, []);

  const startMovieNightPreset = useCallback(
    (presetId: MovieNightPresetId) => {
      const preset = MOVIE_NIGHT_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      if (!projectorOn) toggleProjector();
      if (preset.recommendedSnacks.some((s) => s.includes('popcorn'))) makePopcorn();
      const soundDef = SOUND_MODES.find((m) => m.id === preset.soundMode);
      setTheatre((prev) => ({
        ...prev,
        activeMovieNight: presetId,
        screenPowerOn: true,
        lightingMode: preset.lightingMode,
        seatingArrangement: preset.seating,
        reclined: presetId !== 'gaming-night',
        audio: {
          ...prev.audio,
          soundMode: preset.soundMode,
          volume: soundDef ? soundDef.recommendedVolume : prev.audio.volume,
          bassLevel: soundDef ? soundDef.bassLevel : prev.audio.bassLevel,
          muted: false,
          speakersOn: true,
        },
        traySnacks: preset.recommendedSnacks.map((snackId) => ({ snackId, bitesLeft: 4 })),
      }));
      if (presetId === 'gaming-night') {
        setActiveTab('gaming');
      } else {
        setActiveTab('youtube');
      }
    },
    [makePopcorn, projectorOn, toggleProjector]
  );

  const endMovieNightSession = useCallback(() => {
    setPlayback({ isPlaying: false, currentTime: 0, duration: 0, errorCode: null, errorMessage: null });
    setTheatre((prev) => ({
      ...prev,
      activeMovieNight: null,
      lightingMode: 'cozy',
      reclined: false,
      activeSeatIndex: null,
    }));
  }, []);

  const recordStarCatcherScore = useCallback((score: number) => {
    setTheatre((prev) =>
      score > prev.starCatcherBest ? { ...prev, starCatcherBest: score } : prev
    );
  }, []);

  const recordMemoryMatchWin = useCallback((moves: number) => {
    setTheatre((prev) =>
      prev.memoryMatchBestMoves === null || moves < prev.memoryMatchBestMoves
        ? { ...prev, memoryMatchBestMoves: moves }
        : prev
    );
  }, []);

  return React.createElement(
    TheatreContext.Provider,
    {
      value: {
        theatre,
        activeTab,
        setActiveTab,
        remoteOpen,
        setRemoteOpen,
        playback,
        setPlayback,
        playerCommand,
        sendPlayerCommand,
        toggleScreenPower,
        selectVideoToPlay,
        clearSelectedVideo,
        toggleSaveVideo,
        removeWatchHistoryItem,
        clearWatchHistory,
        setLightingMode,
        cycleLightingMode,
        toggleAutoDimOnPlayback,
        toggleStarCeiling,
        setSeatingArrangement,
        setSofaColorId,
        setCushionColor,
        sitInCinemaSeat,
        toggleRecline,
        standUpFromCinema,
        setVolume,
        adjustVolume,
        toggleMute,
        toggleSpeakers,
        toggleWirelessHeadphones,
        setSoundMode,
        setBassLevel,
        addSnackToTray,
        consumeTraySnack,
        refillAllTrayDrinks,
        clearSnackTray,
        startMovieNightPreset,
        endMovieNightSession,
        recordStarCatcherScore,
        recordMemoryMatchWin,
      },
    },
    children
  );
};

export function useTheatre(): TheatreContextValue {
  const ctx = useContext(TheatreContext);
  if (!ctx) throw new Error('useTheatre must be used within TheatreProvider');
  return ctx;
}

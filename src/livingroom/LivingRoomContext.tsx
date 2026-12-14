import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useWorld } from '../world/WorldContext';
import {
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  parseYouTubeUrl,
} from './YouTubeUrlParser';

export const LIVING_ROOM_STORAGE_KEY = 'sriyas-world-living-room-v1';

export type LivingLightingMode = 'morning' | 'afternoon' | 'sunset' | 'night' | 'movie';
export type LivingSofaTheme = 'blush-sky' | 'lavender-cream' | 'rose-velvet' | 'navy-pastel';
export type LivingCushionStyle = 'pastel-mix' | 'heart-boucle' | 'striped-chic' | 'lavender-silk';
export type LivingRugTheme = 'blush-cloud' | 'cream-marble' | 'lavender-plush' | 'navy-star';
export type LivingCurtainTheme = 'cream-sheer' | 'blush-velvet' | 'baby-blue' | 'lavender-drape';
export type LivingWallpaperTheme = 'blush-navy' | 'cream-panel' | 'lavender-mist' | 'sky-atelier';
export type LivingTvView = 'home' | 'youtube' | 'saved' | 'history' | 'lighting';
export type RealYouTubePlaybackStatus =
  | 'idle'
  | 'loading'
  | 'unstarted'
  | 'buffering'
  | 'playing'
  | 'paused'
  | 'ended'
  | 'error';

export interface LivingYouTubeVideo {
  videoId: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
  addedAt: string;
}

export interface LivingRefreshmentItem {
  id: string;
  name: string;
  emoji: string;
  kind: 'drink' | 'snack';
  color: string;
  kitchenLink?: string;
  description: string;
}

export const LIVING_REFRESHMENT_MENU: LivingRefreshmentItem[] = [
  {
    id: 'iced-latte',
    name: 'Creamy Vanilla Coffee',
    emoji: '☕',
    kind: 'drink',
    color: '#D4A582',
    kitchenLink: 'Coffee / Milk',
    description: 'Warm pastel mug of silky vanilla espresso from Sriya’s Kitchen.',
  },
  {
    id: 'rose-tea',
    name: 'Rose Chamomile Tea',
    emoji: '🫖',
    kind: 'drink',
    color: '#FFB3CF',
    kitchenLink: 'Tea Leaves',
    description: 'Fragrant soothing tea served in a delicate porcelain cup.',
  },
  {
    id: 'chilled-water',
    name: 'Chilled Lemon Water',
    emoji: '💧',
    kind: 'drink',
    color: '#A8D8FF',
    kitchenLink: 'Water',
    description: 'Sparkling cold glass of mineral water with citrus.',
  },
  {
    id: 'butter-popcorn',
    name: 'Movie-Night Popcorn',
    emoji: '🍿',
    kind: 'snack',
    color: '#FFE599',
    kitchenLink: 'Butter',
    description: 'Warm buttered popcorn freshly popped from the lounge machine.',
  },
  {
    id: 'choco-cookies',
    name: 'Soft Choco Cookies',
    emoji: '🍪',
    kind: 'snack',
    color: '#C9946B',
    kitchenLink: 'Flour & Chocolate',
    description: 'Golden bakery cookies arranged on a pastel ceramic tray.',
  },
  {
    id: 'strawberry-macaron',
    name: 'Berry Macaron Dessert',
    emoji: '🧁',
    kind: 'snack',
    color: '#FF9FCB',
    kitchenLink: 'Strawberries',
    description: 'Bite-sized French macarons & strawberry cream petit fours.',
  },
  {
    id: 'cheese-crackers',
    name: 'Savory Snack Platter',
    emoji: '🧀',
    kind: 'snack',
    color: '#FDE08D',
    kitchenLink: 'Cheese',
    description: 'Crispy herb crackers and cheddar bites for cozy binge-watching.',
  },
];

export const SOFA_THEMES: Record<
  LivingSofaTheme,
  { label: string; main: string; light: string; trim: string; accent: string }
> = {
  'blush-sky': {
    label: 'Pink & Baby Blue',
    main: '#FFB2D3',
    light: '#FFD7E9',
    trim: '#A8D8FF',
    accent: '#7EBFF5',
  },
  'lavender-cream': {
    label: 'Lavender & Cream',
    main: '#CDBBFF',
    light: '#E8DFFF',
    trim: '#FFF5EB',
    accent: '#A992EB',
  },
  'rose-velvet': {
    label: 'Blush Velvet',
    main: '#F59DC5',
    light: '#FFCBE2',
    trim: '#FFF8F5',
    accent: '#DE78A8',
  },
  'navy-pastel': {
    label: 'Navy & Blush',
    main: '#3C4775',
    light: '#525F96',
    trim: '#FFB8D6',
    accent: '#A8D8FF',
  },
};

export const CUSHION_STYLES: Record<
  LivingCushionStyle,
  { label: string; c1: string; c2: string; c3: string }
> = {
  'pastel-mix': { label: 'Pastel Trio', c1: '#A8D8FF', c2: '#FFF6EE', c3: '#CDBBFF' },
  'heart-boucle': { label: 'Blush Bouclé', c1: '#FF8FC2', c2: '#FFF8F5', c3: '#FFD3E7' },
  'striped-chic': { label: 'Navy & Cream', c1: '#3A4673', c2: '#FFF8F5', c3: '#A8D8FF' },
  'lavender-silk': { label: 'Lavender Silk', c1: '#CDBBFF', c2: '#FFE6F2', c3: '#D9EEFF' },
};

export const RUG_THEMES: Record<
  LivingRugTheme,
  { label: string; outer: string; inner: string; border: string }
> = {
  'blush-cloud': { label: 'Blush Cloud', outer: '#FFD6E8', inner: '#FFF8FA', border: '#F2A3C7' },
  'cream-marble': { label: 'Cream Ivory', outer: '#FFF4E8', inner: '#FFFDF9', border: '#E8CFB9' },
  'lavender-plush': { label: 'Lavender Plush', outer: '#E5DAFF', inner: '#F7F3FF', border: '#C2ADFA' },
  'navy-star': { label: 'Midnight Navy', outer: '#323C66', inner: '#434F82', border: '#A8D8FF' },
};

export const CURTAIN_THEMES: Record<
  LivingCurtainTheme,
  { label: string; main: string; fold: string }
> = {
  'cream-sheer': { label: 'Cream Sheer', main: '#FFF8F1', fold: '#EAD9C9' },
  'blush-velvet': { label: 'Blush Velvet', main: '#FFD6E8', fold: '#F0AACB' },
  'baby-blue': { label: 'Baby Blue', main: '#D4ECFF', fold: '#A3CFF5' },
  'lavender-drape': { label: 'Lavender Drape', main: '#E4D8FF', fold: '#C1ADFA' },
};

export const WALLPAPER_THEMES: Record<
  LivingWallpaperTheme,
  { label: string; wall: string; stripe: string; panel: string; feature: string }
> = {
  'blush-navy': {
    label: 'Blush & Navy',
    wall: '#FFF6F9',
    stripe: '#FFEBF3',
    panel: '#FFF9F5',
    feature: '#2F3962',
  },
  'cream-panel': {
    label: 'Warm Cream',
    wall: '#FFF9F2',
    stripe: '#F9EFE4',
    panel: '#FFFDF9',
    feature: '#495484',
  },
  'lavender-mist': {
    label: 'Lavender Mist',
    wall: '#F7F3FF',
    stripe: '#EFE7FF',
    panel: '#FFF9FC',
    feature: '#3D3768',
  },
  'sky-atelier': {
    label: 'Sky Atelier',
    wall: '#F2F9FF',
    stripe: '#E4F2FF',
    panel: '#FFFBF8',
    feature: '#2C3D63',
  },
};

export const LIVING_LIGHTING_MODES: {
  id: LivingLightingMode;
  label: string;
  icon: string;
  desc: string;
  overlayColor: string;
  overlayOpacity: number;
}[] = [
  {
    id: 'morning',
    label: 'Morning',
    icon: '☀️',
    desc: 'Soft natural morning sunlight',
    overlayColor: '#FFF5DC',
    overlayOpacity: 0.08,
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    icon: '🌤️',
    desc: 'Bright, airy & fresh daylight',
    overlayColor: '#EBF6FF',
    overlayOpacity: 0.05,
  },
  {
    id: 'sunset',
    label: 'Sunset',
    icon: '🌅',
    desc: 'Warm orange-pink golden hour',
    overlayColor: '#FFB08E',
    overlayOpacity: 0.16,
  },
  {
    id: 'night',
    label: 'Night',
    icon: '🌙',
    desc: 'Cozy ambient evening glow',
    overlayColor: '#1B2145',
    overlayOpacity: 0.28,
  },
  {
    id: 'movie',
    label: 'Movie Mode',
    icon: '🎬',
    desc: 'Dimmed lights, TV glow & pastel LED strips',
    overlayColor: '#121633',
    overlayOpacity: 0.44,
  },
];

/**
 * Re-exported from dedicated YouTubeUrlParser.ts for clean modular structure.
 */
export const parseLivingYouTubeId = parseYouTubeUrl;
export const getYouTubeWatchLink = getYouTubeWatchUrl;
export const getYouTubeThumbUrl = getYouTubeThumbnailUrl;

export interface LivingRoomPersistedState {
  // Smart TV
  tvPowerOn: boolean;
  tvView: LivingTvView;
  selectedVideo: LivingYouTubeVideo | null;
  watchHistory: LivingYouTubeVideo[];
  savedVideos: LivingYouTubeVideo[];
  videoQueue: LivingYouTubeVideo[];
  volume: number;
  muted: boolean;

  // Smart Lighting & Ambience
  lightingMode: LivingLightingMode;
  chandelierOn: boolean;
  floorLampOn: boolean;
  ledStripOn: boolean;
  ledColor: string;
  curtainsOpen: boolean;
  movieNightActive: boolean;

  // Customization
  sofaTheme: LivingSofaTheme;
  cushionStyle: LivingCushionStyle;
  rugTheme: LivingRugTheme;
  curtainTheme: LivingCurtainTheme;
  wallpaperTheme: LivingWallpaperTheme;

  // Entertainment & Refreshments
  consoleOn: boolean;
  popcornPopped: boolean;
  tableTrayIds: string[];
  carriedRefreshmentId: string | null;
  remoteHeld: boolean;
}

export const DEFAULT_LIVING_ROOM_STATE: LivingRoomPersistedState = {
  tvPowerOn: false,
  tvView: 'youtube',
  selectedVideo: null,
  watchHistory: [],
  savedVideos: [],
  videoQueue: [],
  volume: 70,
  muted: false,

  lightingMode: 'morning',
  chandelierOn: true,
  floorLampOn: true,
  ledStripOn: true,
  ledColor: '#FF9FCB',
  curtainsOpen: true,
  movieNightActive: false,

  sofaTheme: 'blush-sky',
  cushionStyle: 'pastel-mix',
  rugTheme: 'blush-cloud',
  curtainTheme: 'cream-sheer',
  wallpaperTheme: 'blush-navy',

  consoleOn: true,
  popcornPopped: false,
  tableTrayIds: ['iced-latte', 'butter-popcorn', 'choco-cookies'],
  carriedRefreshmentId: null,
  remoteHeld: false,
};

function loadLivingRoomState(): LivingRoomPersistedState {
  if (typeof window === 'undefined') return DEFAULT_LIVING_ROOM_STATE;
  try {
    const raw = window.localStorage.getItem(LIVING_ROOM_STORAGE_KEY);
    if (!raw) return DEFAULT_LIVING_ROOM_STATE;
    const parsed = JSON.parse(raw) as Partial<LivingRoomPersistedState>;
    return {
      ...DEFAULT_LIVING_ROOM_STATE,
      ...parsed,
      watchHistory: Array.isArray(parsed.watchHistory) ? parsed.watchHistory : [],
      savedVideos: Array.isArray(parsed.savedVideos) ? parsed.savedVideos : [],
      videoQueue: Array.isArray(parsed.videoQueue) ? parsed.videoQueue : [],
      tableTrayIds:
        Array.isArray(parsed.tableTrayIds) && parsed.tableTrayIds.length > 0
          ? parsed.tableTrayIds
          : DEFAULT_LIVING_ROOM_STATE.tableTrayIds,
    };
  } catch {
    return DEFAULT_LIVING_ROOM_STATE;
  }
}

export interface LiveYouTubePlaybackState {
  status: RealYouTubePlaybackStatus;
  currentTime: number;
  duration: number;
  errorCode: number | null;
  errorMessage: string | null;
}

export interface LivingPlayerCommand {
  seq: number;
  type: 'play' | 'pause' | 'toggle' | 'seekBy' | 'seekTo' | 'fullscreen';
  value?: number;
}

interface LivingRoomContextValue {
  living: LivingRoomPersistedState;
  playback: LiveYouTubePlaybackState;
  setPlayback: React.Dispatch<React.SetStateAction<LiveYouTubePlaybackState>>;
  playerCommand: LivingPlayerCommand | null;
  sendPlayerCommand: (type: LivingPlayerCommand['type'], value?: number) => void;

  // TV Power & Navigation
  setTvPowerOn: (on: boolean) => void;
  toggleTvPower: () => void;
  setTvView: (view: LivingTvView) => void;
  loadYouTubeVideo: (video: LivingYouTubeVideo) => void;
  clearSelectedVideo: () => void;
  toggleSaveVideo: (video: LivingYouTubeVideo) => void;
  addToQueue: (video: LivingYouTubeVideo) => void;
  playNextInQueue: () => boolean;
  clearWatchHistory: () => void;
  setVolume: (vol: number) => void;
  adjustVolume: (delta: number) => void;
  toggleMute: () => void;

  // Lighting & Movie Night
  setLightingMode: (mode: LivingLightingMode) => void;
  toggleChandelier: () => void;
  toggleFloorLamp: () => void;
  toggleLedStrip: () => void;
  setLedColor: (hex: string) => void;
  toggleCurtains: () => void;
  activateMovieNightLighting: () => void;
  exitMovieNightLighting: () => void;

  // Room Customization
  setSofaTheme: (theme: LivingSofaTheme) => void;
  setCushionStyle: (style: LivingCushionStyle) => void;
  setRugTheme: (theme: LivingRugTheme) => void;
  setCurtainTheme: (theme: LivingCurtainTheme) => void;
  setWallpaperTheme: (theme: LivingWallpaperTheme) => void;

  // Entertainment & Refreshments
  toggleConsole: () => void;
  popFreshPopcorn: () => void;
  addRefreshmentToTray: (itemId: string) => void;
  pickUpRefreshment: (itemId: string | null) => void;
  setRemoteHeld: (held: boolean) => void;
  carriedRefreshment: LivingRefreshmentItem | null;
}

const LivingRoomContext = createContext<LivingRoomContextValue | null>(null);

export const LivingRoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setSmartMode } = useWorld();
  const [living, setLiving] = useState<LivingRoomPersistedState>(() => loadLivingRoomState());
  const [playback, setPlayback] = useState<LiveYouTubePlaybackState>({
    status: 'idle',
    currentTime: 0,
    duration: 0,
    errorCode: null,
    errorMessage: null,
  });
  const [playerCommand, setPlayerCommand] = useState<LivingPlayerCommand | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIVING_ROOM_STORAGE_KEY, JSON.stringify(living));
    } catch {
      // ignore quota errors
    }
  }, [living]);

  const sendPlayerCommand = useCallback((type: LivingPlayerCommand['type'], value?: number) => {
    setPlayerCommand((prev) => ({ seq: (prev?.seq ?? 0) + 1, type, value }));
  }, []);

  const setTvPowerOn = useCallback((on: boolean) => {
    setLiving((prev) => ({ ...prev, tvPowerOn: on }));
    if (!on) {
      setPlayback({
        status: 'idle',
        currentTime: 0,
        duration: 0,
        errorCode: null,
        errorMessage: null,
      });
    }
  }, []);

  const toggleTvPower = useCallback(() => {
    setLiving((prev) => {
      const next = !prev.tvPowerOn;
      if (!next) {
        setPlayback({
          status: 'idle',
          currentTime: 0,
          duration: 0,
          errorCode: null,
          errorMessage: null,
        });
      }
      return { ...prev, tvPowerOn: next };
    });
  }, []);

  const setTvView = useCallback((tvView: LivingTvView) => {
    setLiving((prev) => ({ ...prev, tvView, tvPowerOn: true }));
  }, []);

  const loadYouTubeVideo = useCallback((video: LivingYouTubeVideo) => {
    setLiving((prev) => {
      const nextHistory = [
        video,
        ...prev.watchHistory.filter((h) => h.videoId !== video.videoId),
      ].slice(0, 24);
      const nextQueue = prev.videoQueue.some((q) => q.videoId === video.videoId)
        ? prev.videoQueue
        : [...prev.videoQueue, video].slice(-20);
      return {
        ...prev,
        tvPowerOn: true,
        tvView: 'youtube',
        selectedVideo: video,
        watchHistory: nextHistory,
        videoQueue: nextQueue,
      };
    });
  }, []);

  const clearSelectedVideo = useCallback(() => {
    setLiving((prev) => ({ ...prev, selectedVideo: null }));
    setPlayback({
      status: 'idle',
      currentTime: 0,
      duration: 0,
      errorCode: null,
      errorMessage: null,
    });
  }, []);

  const toggleSaveVideo = useCallback((video: LivingYouTubeVideo) => {
    setLiving((prev) => {
      const exists = prev.savedVideos.some((v) => v.videoId === video.videoId);
      return {
        ...prev,
        savedVideos: exists
          ? prev.savedVideos.filter((v) => v.videoId !== video.videoId)
          : [video, ...prev.savedVideos],
      };
    });
  }, []);

  const addToQueue = useCallback((video: LivingYouTubeVideo) => {
    setLiving((prev) => {
      if (prev.videoQueue.some((q) => q.videoId === video.videoId)) return prev;
      return { ...prev, videoQueue: [...prev.videoQueue, video].slice(-20) };
    });
  }, []);

  const playNextInQueue = useCallback(() => {
    if (living.videoQueue.length < 2) return false;
    const idx = living.selectedVideo
      ? living.videoQueue.findIndex((v) => v.videoId === living.selectedVideo?.videoId)
      : -1;
    const nextIdx = (idx + 1) % living.videoQueue.length;
    const nextVideo = living.videoQueue[nextIdx];
    if (!nextVideo) return false;
    loadYouTubeVideo(nextVideo);
    return true;
  }, [living.videoQueue, living.selectedVideo, loadYouTubeVideo]);

  const clearWatchHistory = useCallback(() => {
    setLiving((prev) => ({ ...prev, watchHistory: [] }));
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(vol)));
    setLiving((prev) => ({ ...prev, volume: clamped, muted: clamped === 0 ? true : false }));
  }, []);

  const adjustVolume = useCallback((delta: number) => {
    setLiving((prev) => {
      const clamped = Math.max(0, Math.min(100, prev.volume + delta));
      return { ...prev, volume: clamped, muted: clamped === 0 };
    });
  }, []);

  const toggleMute = useCallback(() => {
    setLiving((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const setLightingMode = useCallback(
    (lightingMode: LivingLightingMode) => {
      setLiving((prev) => ({
        ...prev,
        lightingMode,
        movieNightActive: lightingMode === 'movie',
        ledStripOn: lightingMode === 'movie' ? true : prev.ledStripOn,
      }));
      if (lightingMode === 'movie') setSmartMode('movie');
      else if (lightingMode === 'night') setSmartMode('relax');
      else if (lightingMode === 'morning') setSmartMode('morning');
    },
    [setSmartMode]
  );

  const toggleChandelier = useCallback(() => {
    setLiving((prev) => ({ ...prev, chandelierOn: !prev.chandelierOn }));
  }, []);

  const toggleFloorLamp = useCallback(() => {
    setLiving((prev) => ({ ...prev, floorLampOn: !prev.floorLampOn }));
  }, []);

  const toggleLedStrip = useCallback(() => {
    setLiving((prev) => ({ ...prev, ledStripOn: !prev.ledStripOn }));
  }, []);

  const setLedColor = useCallback((ledColor: string) => {
    setLiving((prev) => ({ ...prev, ledColor, ledStripOn: true }));
  }, []);

  const toggleCurtains = useCallback(() => {
    setLiving((prev) => ({ ...prev, curtainsOpen: !prev.curtainsOpen }));
  }, []);

  const activateMovieNightLighting = useCallback(() => {
    setLiving((prev) => ({
      ...prev,
      lightingMode: 'movie',
      chandelierOn: false,
      floorLampOn: false,
      ledStripOn: true,
      curtainsOpen: false,
      tvPowerOn: true,
      tvView: 'youtube',
      movieNightActive: true,
      remoteHeld: true,
    }));
    setSmartMode('movie');
  }, [setSmartMode]);

  const exitMovieNightLighting = useCallback(() => {
    setLiving((prev) => ({
      ...prev,
      lightingMode: 'morning',
      chandelierOn: true,
      floorLampOn: true,
      curtainsOpen: true,
      movieNightActive: false,
    }));
    setSmartMode('morning');
  }, [setSmartMode]);

  const setSofaTheme = useCallback((sofaTheme: LivingSofaTheme) => {
    setLiving((prev) => ({ ...prev, sofaTheme }));
  }, []);

  const setCushionStyle = useCallback((cushionStyle: LivingCushionStyle) => {
    setLiving((prev) => ({ ...prev, cushionStyle }));
  }, []);

  const setRugTheme = useCallback((rugTheme: LivingRugTheme) => {
    setLiving((prev) => ({ ...prev, rugTheme }));
  }, []);

  const setCurtainTheme = useCallback((curtainTheme: LivingCurtainTheme) => {
    setLiving((prev) => ({ ...prev, curtainTheme }));
  }, []);

  const setWallpaperTheme = useCallback((wallpaperTheme: LivingWallpaperTheme) => {
    setLiving((prev) => ({ ...prev, wallpaperTheme }));
  }, []);

  const toggleConsole = useCallback(() => {
    setLiving((prev) => ({ ...prev, consoleOn: !prev.consoleOn }));
  }, []);

  const popFreshPopcorn = useCallback(() => {
    setLiving((prev) => ({
      ...prev,
      popcornPopped: true,
      tableTrayIds: prev.tableTrayIds.includes('butter-popcorn')
        ? prev.tableTrayIds
        : [...prev.tableTrayIds, 'butter-popcorn'],
    }));
  }, []);

  const addRefreshmentToTray = useCallback((itemId: string) => {
    setLiving((prev) => ({
      ...prev,
      tableTrayIds: prev.tableTrayIds.includes(itemId)
        ? prev.tableTrayIds
        : [...prev.tableTrayIds.slice(-4), itemId],
    }));
  }, []);

  const pickUpRefreshment = useCallback((carriedRefreshmentId: string | null) => {
    setLiving((prev) => ({ ...prev, carriedRefreshmentId }));
  }, []);

  const setRemoteHeld = useCallback((remoteHeld: boolean) => {
    setLiving((prev) => ({ ...prev, remoteHeld }));
  }, []);

  const carriedRefreshment = useMemo(
    () => LIVING_REFRESHMENT_MENU.find((i) => i.id === living.carriedRefreshmentId) ?? null,
    [living.carriedRefreshmentId]
  );

  const value = useMemo<LivingRoomContextValue>(
    () => ({
      living,
      playback,
      setPlayback,
      playerCommand,
      sendPlayerCommand,
      setTvPowerOn,
      toggleTvPower,
      setTvView,
      loadYouTubeVideo,
      clearSelectedVideo,
      toggleSaveVideo,
      addToQueue,
      playNextInQueue,
      clearWatchHistory,
      setVolume,
      adjustVolume,
      toggleMute,
      setLightingMode,
      toggleChandelier,
      toggleFloorLamp,
      toggleLedStrip,
      setLedColor,
      toggleCurtains,
      activateMovieNightLighting,
      exitMovieNightLighting,
      setSofaTheme,
      setCushionStyle,
      setRugTheme,
      setCurtainTheme,
      setWallpaperTheme,
      toggleConsole,
      popFreshPopcorn,
      addRefreshmentToTray,
      pickUpRefreshment,
      setRemoteHeld,
      carriedRefreshment,
    }),
    [
      living,
      playback,
      playerCommand,
      sendPlayerCommand,
      setTvPowerOn,
      toggleTvPower,
      setTvView,
      loadYouTubeVideo,
      clearSelectedVideo,
      toggleSaveVideo,
      addToQueue,
      playNextInQueue,
      clearWatchHistory,
      setVolume,
      adjustVolume,
      toggleMute,
      setLightingMode,
      toggleChandelier,
      toggleFloorLamp,
      toggleLedStrip,
      setLedColor,
      toggleCurtains,
      activateMovieNightLighting,
      exitMovieNightLighting,
      setSofaTheme,
      setCushionStyle,
      setRugTheme,
      setCurtainTheme,
      setWallpaperTheme,
      toggleConsole,
      popFreshPopcorn,
      addRefreshmentToTray,
      pickUpRefreshment,
      setRemoteHeld,
      carriedRefreshment,
    ]
  );

  return <LivingRoomContext.Provider value={value}>{children}</LivingRoomContext.Provider>;
};

export function useLivingRoom(): LivingRoomContextValue {
  const ctx = useContext(LivingRoomContext);
  if (!ctx) throw new Error('useLivingRoom must be used inside LivingRoomProvider');
  return ctx;
}

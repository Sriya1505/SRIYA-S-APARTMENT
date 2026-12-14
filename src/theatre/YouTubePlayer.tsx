import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ExternalLink, Maximize2, Minimize2, Tv } from 'lucide-react';
import {
  LIGHTING_MODES,
  getOfficialYouTubeWatchUrl,
  useTheatre,
} from './MovieNightSystem';
import { getEffectivePlayerVolume } from './SurroundSoundSystem';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (vol: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadOfficialYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube IFrame API failed to initialize.'));
      }
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Could not reach YouTube IFrame API (network or content blocker).'));
      };
      document.head.appendChild(script);
    }

    window.setTimeout(() => {
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve(window.YT);
      }
    }, 8000);
  });

  return ytApiPromise;
}

function describeYouTubeError(code: number): string {
  switch (code) {
    case 2:
      return 'Invalid YouTube video ID or URL parameter.';
    case 5:
      return 'Your browser could not play this HTML5 YouTube video stream.';
    case 100:
      return 'This video was removed, made private, or could not be found on YouTube.';
    case 101:
    case 150:
      return 'The video owner has disabled embedded playback outside YouTube. Click "Open on YouTube" to watch it directly on YouTube.';
    default:
      return 'YouTube playback was blocked or unavailable in this browser session. You can still open it directly on YouTube.';
  }
}

interface YouTubePlayerProps {
  onOpenSearch: () => void;
}

/**
 * Official YouTube IFrame Player API integration framed inside Sriya's 4K Private Cinema Screen.
 * Never preloads videos until the user explicitly selects one, cleans up player instances on unmount,
 * and handles embed restrictions transparently with an external Open YouTube link.
 */
export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({ onOpenSearch }) => {
  const { theatre, playback, setPlayback, playerCommand, setLightingMode } = useTheatre();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const lightingMeta =
    LIGHTING_MODES.find((m) => m.id === theatre.lightingMode) ?? LIGHTING_MODES[0];
  const selectedVideo = theatre.selectedVideo;
  const videoId = selectedVideo?.videoId ?? null;

  // Track real browser fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Mount & cleanly destroy official YT.Player ONLY when screen is ON and a video is selected
  useEffect(() => {
    if (!theatre.screenPowerOn || !videoId) {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore cleanup errors
        }
        playerRef.current = null;
      }
      setPlayback({
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        errorCode: null,
        errorMessage: null,
      });
      return;
    }

    let cancelled = false;
    let pollTimer = 0;
    setApiLoading(true);
    setPlayback({
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      errorCode: null,
      errorMessage: null,
    });

    loadOfficialYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !playerMountRef.current) return;
        setApiLoading(false);

        // Fresh inner mount node so YT.Player never conflicts with React DOM reconciliation
        playerMountRef.current.innerHTML = '';
        const hostEl = document.createElement('div');
        hostEl.className = 'w-full h-full';
        playerMountRef.current.appendChild(hostEl);

        const effectiveVol = getEffectivePlayerVolume(theatre.audio);

        const player = new YT.Player(hostEl, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            controls: 1,
            enablejsapi: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              ev.target.setVolume(effectiveVol);
              if (effectiveVol === 0) ev.target.mute();
              else ev.target.unMute();
              const dur = ev.target.getDuration?.() ?? 0;
              setPlayback((prev) => ({ ...prev, duration: Number.isFinite(dur) ? dur : 0 }));
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              const playing = ev.data === YT.PlayerState.PLAYING;
              const cur = ev.target.getCurrentTime?.() ?? 0;
              const dur = ev.target.getDuration?.() ?? 0;
              setPlayback((prev) => ({
                ...prev,
                isPlaying: playing,
                currentTime: Number.isFinite(cur) ? cur : prev.currentTime,
                duration: Number.isFinite(dur) && dur > 0 ? dur : prev.duration,
                errorCode: null,
                errorMessage: null,
              }));
              if (playing && theatre.autoDimOnPlayback && theatre.lightingMode !== 'movie') {
                setLightingMode('movie');
              }
            },
            onError: (ev) => {
              if (cancelled) return;
              setPlayback((prev) => ({
                ...prev,
                isPlaying: false,
                errorCode: ev.data,
                errorMessage: describeYouTubeError(ev.data),
              }));
            },
          },
        });

        playerRef.current = player;

        pollTimer = window.setInterval(() => {
          if (cancelled || !playerRef.current) return;
          try {
            const cur = playerRef.current.getCurrentTime?.();
            const dur = playerRef.current.getDuration?.();
            if (typeof cur === 'number' && Number.isFinite(cur)) {
              setPlayback((prev) => ({
                ...prev,
                currentTime: cur,
                duration: typeof dur === 'number' && dur > 0 ? dur : prev.duration,
              }));
            }
          } catch {
            // ignore transient YT player polling errors
          }
        }, 500);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setApiLoading(false);
        setPlayback((prev) => ({
          ...prev,
          isPlaying: false,
          errorCode: -1,
          errorMessage:
            err instanceof Error
              ? err.message
              : 'Could not load YouTube IFrame API. Use "Open on YouTube" below.',
        }));
      });

    return () => {
      cancelled = true;
      if (pollTimer) window.clearInterval(pollTimer);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [theatre.screenPowerOn, videoId]);

  // Synchronize real volume & mute into active YT.Player instance
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const effectiveVol = getEffectivePlayerVolume(theatre.audio);
    try {
      p.setVolume(effectiveVol);
      if (effectiveVol === 0) p.mute();
      else p.unMute();
    } catch {
      // ignore if player not ready yet
    }
  }, [
    theatre.audio.volume,
    theatre.audio.muted,
    theatre.audio.speakersOn,
    theatre.audio.wirelessHeadphonesOn,
  ]);

  // Execute commands from CinemaControls & TheatreRemote
  useEffect(() => {
    if (!playerCommand) return;
    const p = playerRef.current;

    if (playerCommand.type === 'fullscreen') {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined);
      } else if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => undefined);
      }
      return;
    }

    if (!p) return;
    try {
      switch (playerCommand.type) {
        case 'play':
          p.playVideo();
          break;
        case 'pause':
          p.pauseVideo();
          break;
        case 'toggle':
          if (playback.isPlaying) p.pauseVideo();
          else p.playVideo();
          break;
        case 'seek':
          if (typeof playerCommand.value === 'number') {
            p.seekTo(Math.max(0, playerCommand.value), true);
            setPlayback((prev) => ({ ...prev, currentTime: Math.max(0, playerCommand.value ?? 0) }));
          }
          break;
        case 'seekBy': {
          const cur = p.getCurrentTime?.() ?? playback.currentTime;
          const next = Math.max(0, cur + (playerCommand.value ?? 0));
          p.seekTo(next, true);
          setPlayback((prev) => ({ ...prev, currentTime: next }));
          break;
        }
      }
    } catch {
      // ignore transient YT API command errors
    }
  }, [playerCommand]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else if (containerRef.current?.requestFullscreen) {
      containerRef.current.requestFullscreen().catch(() => undefined);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-2xl overflow-hidden bg-[#0E1226] border-2 transition-shadow duration-500"
      style={{
        borderColor: lightingMeta.ledPrimary,
        boxShadow: theatre.screenPowerOn
          ? `0 0 36px ${lightingMeta.wallGlow}, 0 0 14px ${lightingMeta.ledSecondary}55`
          : 'none',
      }}
    >
      {/* Top Cinema Bezel Bar */}
      <div className="px-3 py-1.5 bg-[#121730] border-b border-white/10 flex items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              theatre.screenPowerOn ? 'bg-[#7CE0B8] animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span className="font-pixel text-[#FFE6F2] truncate">
            {!theatre.screenPowerOn
              ? '4K CINEMA DISPLAY · STANDBY'
              : selectedVideo
              ? `NOW SHOWING ♡ · ${selectedVideo.title}`
              : '4K ULTRA-WIDE HOME CINEMA · READY'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {selectedVideo && (
            <a
              href={getOfficialYouTubeWatchUrl(selectedVideo.videoId)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-0.5 rounded-lg bg-[#FF0033]/90 hover:bg-[#FF0033] text-white font-bold flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" /> Open YouTube
            </a>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            title={isFullscreen ? 'Exit Full-Screen' : 'Full-Screen Cinema'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Responsive 16:9 / Cinema Viewport */}
      <div className={`relative w-full bg-[#090C1A] ${isFullscreen ? 'h-[calc(100vh-34px)]' : 'aspect-video max-h-[54vh]'}`}>
        {!theatre.screenPowerOn ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-slate-300 gap-2">
            <Tv className="w-10 h-10 text-slate-500" />
            <p className="font-pixel text-xs text-slate-300">CINEMA DISPLAY IS POWERED OFF</p>
            <p className="text-[11px] text-slate-400">
              Press the Power button on the Cinema Remote or select a YouTube video to power ON.
            </p>
          </div>
        ) : !selectedVideo ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-3 bg-gradient-to-br from-[#141936] via-[#221A44] to-[#121A34]">
            <div className="w-14 h-10 rounded-2xl bg-[#FF0033] flex items-center justify-center shadow-[0_0_24px_rgba(255,0,51,0.45)] border border-white/20">
              <span className="text-white text-lg ml-0.5">▶</span>
            </div>
            <h3 className="font-pixel text-sm sm:text-base text-white">
              YOUR CINEMA, YOUR YOUTUBE
            </h3>
            <p className="text-xs text-[#D9EEFF] max-w-md">
              Search for something you love or paste a YouTube link to begin.
            </p>
            <button
              type="button"
              onClick={onOpenSearch}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-xs shadow-lg hover:scale-[1.02] transition"
            >
              ▶ Search YouTube or Paste Link
            </button>
          </div>
        ) : (
          <>
            {/* Actual Official YouTube IFrame Mount */}
            <div ref={playerMountRef} className="w-full h-full" />

            {apiLoading && (
              <div className="absolute inset-0 bg-[#0E1226]/90 flex flex-col items-center justify-center gap-2 text-white">
                <div className="w-7 h-7 rounded-full border-2 border-[#FF9FCB] border-t-transparent animate-spin" />
                <p className="font-pixel text-[11px] text-[#FFE6F2]">
                  CONNECTING OFFICIAL YOUTUBE PLAYER...
                </p>
              </div>
            )}

            {playback.errorMessage && (
              <div className="absolute inset-0 bg-[#141830]/95 flex flex-col items-center justify-center text-center p-6 gap-3 text-white">
                <AlertTriangle className="w-9 h-9 text-[#FDE047]" />
                <p className="font-pixel text-xs text-[#FF9FCB]">EMBEDDED PLAYBACK UNAVAILABLE</p>
                <p className="text-xs text-[#D9EEFF] max-w-md leading-relaxed">
                  {playback.errorMessage}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={getOfficialYouTubeWatchUrl(selectedVideo.videoId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#FF0033] text-white font-bold text-xs flex items-center gap-1.5 shadow"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> OPEN YOUTUBE ↗
                  </a>
                  <button
                    type="button"
                    onClick={onOpenSearch}
                    className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs"
                  >
                    Choose Another Video
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

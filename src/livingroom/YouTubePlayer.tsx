import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLivingRoom } from './LivingRoomContext';
import { getYouTubeThumbnailUrl, getYouTubeWatchUrl } from './YouTubeUrlParser';

interface YTPlayerInstance {
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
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
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

let sharedYtApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Browser window unavailable'));
  }
  const win = window as unknown as {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  };

  if (win.YT && typeof win.YT.Player === 'function') {
    return Promise.resolve(win.YT);
  }
  if (sharedYtApiPromise) return sharedYtApiPromise;

  sharedYtApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    let settled = false;
    const finish = (yt: YTNamespace) => {
      if (settled) return;
      settled = true;
      window.clearInterval(readyPoll);
      window.clearTimeout(timeoutId);
      resolve(yt);
    };

    const prev = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      if (win.YT && typeof win.YT.Player === 'function') {
        finish(win.YT);
      }
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearInterval(readyPoll);
        window.clearTimeout(timeoutId);
        sharedYtApiPromise = null;
        reject(
          new Error(
            'Could not load the official YouTube IFrame Player API. Check your internet connection or ad-blocker.'
          )
        );
      };
      document.head.appendChild(script);
    }

    // Reliable poll in case another component already triggered onYouTubeIframeAPIReady
    const readyPoll = window.setInterval(() => {
      if (win.YT && typeof win.YT.Player === 'function') {
        finish(win.YT);
      }
    }, 150);

    const timeoutId = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        window.clearInterval(readyPoll);
        sharedYtApiPromise = null;
        reject(new Error('Timed out while connecting to YouTube IFrame Player API.'));
      }
    }, 10000);
  });

  return sharedYtApiPromise;
}

function describeYouTubeErrorCode(code: number): string {
  switch (code) {
    case 2:
      return 'Invalid YouTube video ID or URL format.';
    case 5:
      return 'Your browser could not play this HTML5 YouTube video stream.';
    case 100:
      return 'This video was removed, deleted, or marked private on YouTube.';
    case 101:
    case 150:
      return 'Embedding is disabled by the video owner or restricted by age/region policy. Open it on YouTube below to watch directly.';
    default:
      return 'YouTube could not play this video inside the embedded TV. You can open it on YouTube below.';
  }
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface LivingYouTubePlayerProps {
  variant?: 'full' | 'wall';
  onFocusUrlInput?: () => void;
  onExpandFullTv?: () => void;
}

/**
 * Single-Instance Official YouTube IFrame Player API for Sriya's Living Room Smart TV.
 * - Maintains ONE player instance while TV is ON and switches videos via `loadVideoById()` (no duplicate iframes!).
 * - Cleanly destroys the player on TV OFF or unmount.
 * - Detects browser autoplay restrictions and provides a one-click Play button without pretending playback started.
 * - Supports both `variant="full"` (Smart TV Panel) and `variant="wall"` (live embedded inside the Living Room wall TV!).
 */
export const YouTubePlayer: React.FC<LivingYouTubePlayerProps> = ({
  variant = 'full',
  onFocusUrlInput,
  onExpandFullTv,
}) => {
  const {
    living,
    playback,
    setPlayback,
    playerCommand,
    sendPlayerCommand,
    setVolume,
    toggleMute,
    playNextInQueue,
  } = useLivingRoom();

  const screenWrapperRef = useRef<HTMLDivElement | null>(null);
  const mountNodeRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef<boolean>(false);
  const loadedVideoIdRef = useRef<string | null>(null);
  const volumeRef = useRef({ volume: living.volume, muted: living.muted });
  volumeRef.current = { volume: living.volume, muted: living.muted };

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const selectedVideo = living.selectedVideo;
  const videoId = selectedVideo?.videoId ?? null;
  const shouldBeActive = living.tvPowerOn && Boolean(videoId);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleFullscreenToggle = useCallback(() => {
    const el = screenWrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }, []);

  // 1. Initialize ONE single YT.Player when TV is ON and a video exists; destroy ONLY on TV OFF / unload / unmount
  useEffect(() => {
    if (!shouldBeActive || !videoId) {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      playerReadyRef.current = false;
      loadedVideoIdRef.current = null;
      setAutoplayBlocked(false);
      setPlayback({
        status: 'idle',
        currentTime: 0,
        duration: 0,
        errorCode: null,
        errorMessage: null,
      });
      return;
    }

    // If single player instance ALREADY exists & is ready, switch cleanly via loadVideoById (no duplicate player!)
    if (playerRef.current && playerReadyRef.current) {
      if (loadedVideoIdRef.current !== videoId) {
        loadedVideoIdRef.current = videoId;
        setAutoplayBlocked(false);
        setPlayback({
          status: 'loading',
          currentTime: 0,
          duration: 0,
          errorCode: null,
          errorMessage: null,
        });
        try {
          playerRef.current.loadVideoById(videoId);
          playerRef.current.playVideo();
        } catch {
          // fallback handled by error state if needed
        }
      }
      return;
    }

    // Otherwise create the single YT.Player instance now
    let cancelled = false;
    let pollInterval = 0;
    let autoplayCheckTimer = 0;

    setAutoplayBlocked(false);
    setPlayback({
      status: 'loading',
      currentTime: 0,
      duration: 0,
      errorCode: null,
      errorMessage: null,
    });

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !mountNodeRef.current) return;

        mountNodeRef.current.innerHTML = '';
        const host = document.createElement('div');
        host.className = 'w-full h-full';
        mountNodeRef.current.appendChild(host);

        const initialVid = videoId;
        loadedVideoIdRef.current = initialVid;

        const player = new YT.Player(host, {
          videoId: initialVid,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            controls: 1,
            enablejsapi: 1,
            fs: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              playerReadyRef.current = true;
              const { volume, muted } = volumeRef.current;
              try {
                ev.target.setVolume(volume);
                if (muted || volume === 0) ev.target.mute();
                else ev.target.unMute();
                ev.target.playVideo();
              } catch {
                // ignore
              }
              const dur = ev.target.getDuration?.() ?? 0;
              setPlayback((prev) => ({
                ...prev,
                status: prev.status === 'loading' ? 'unstarted' : prev.status,
                duration: Number.isFinite(dur) ? dur : 0,
              }));

              // Detect if browser blocked unmuted autoplay
              autoplayCheckTimer = window.setTimeout(() => {
                if (cancelled || !playerRef.current) return;
                try {
                  const st = playerRef.current.getPlayerState?.();
                  if (st === YT.PlayerState.UNSTARTED || st === YT.PlayerState.CUED) {
                    setAutoplayBlocked(true);
                  }
                } catch {
                  // ignore
                }
              }, 1400);
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              const st = ev.data;
              let nextStatus: typeof playback.status = 'unstarted';
              if (st === YT.PlayerState.PLAYING) {
                nextStatus = 'playing';
                setAutoplayBlocked(false);
              } else if (st === YT.PlayerState.PAUSED) {
                nextStatus = 'paused';
                setAutoplayBlocked(false);
              } else if (st === YT.PlayerState.BUFFERING) {
                nextStatus = 'buffering';
                setAutoplayBlocked(false);
              } else if (st === YT.PlayerState.ENDED) {
                nextStatus = 'ended';
              } else if (st === YT.PlayerState.CUED || st === YT.PlayerState.UNSTARTED) {
                nextStatus = 'unstarted';
              }

              const cur = ev.target.getCurrentTime?.() ?? 0;
              const dur = ev.target.getDuration?.() ?? 0;
              setPlayback((prev) => ({
                ...prev,
                status: nextStatus,
                currentTime: Number.isFinite(cur) ? cur : prev.currentTime,
                duration: Number.isFinite(dur) && dur > 0 ? dur : prev.duration,
                errorCode: null,
                errorMessage: null,
              }));
            },
            onError: (ev) => {
              if (cancelled) return;
              setAutoplayBlocked(false);
              setPlayback((prev) => ({
                ...prev,
                status: 'error',
                errorCode: ev.data,
                errorMessage: describeYouTubeErrorCode(ev.data),
              }));
            },
          },
        });

        playerRef.current = player;

        pollInterval = window.setInterval(() => {
          if (cancelled || !playerRef.current || !playerReadyRef.current) return;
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
            // ignore transient polling errors
          }
        }, 500);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not reach YouTube. Open the video directly on YouTube.';
        setPlayback((prev) => ({
          ...prev,
          status: 'error',
          errorCode: -1,
          errorMessage: msg,
        }));
      });

    return () => {
      cancelled = true;
      if (pollInterval) window.clearInterval(pollInterval);
      if (autoplayCheckTimer) window.clearTimeout(autoplayCheckTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldBeActive, videoId]);

  // Guaranteed full cleanup on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
        playerReadyRef.current = false;
        loadedVideoIdRef.current = null;
      }
    };
  }, []);

  // Sync live volume & mute changes directly to active YT.Player
  useEffect(() => {
    const p = playerRef.current;
    if (!p || !playerReadyRef.current) return;
    try {
      p.setVolume(living.volume);
      if (living.muted || living.volume === 0) p.mute();
      else p.unMute();
    } catch {
      // ignore before ready
    }
  }, [living.volume, living.muted]);

  // Execute commands from TVRemote or control bar directly on YT.Player
  useEffect(() => {
    if (!playerCommand) return;
    if (playerCommand.type === 'fullscreen') {
      handleFullscreenToggle();
      return;
    }
    const p = playerRef.current;
    if (!p || !playerReadyRef.current) return;
    try {
      if (playerCommand.type === 'play') {
        setAutoplayBlocked(false);
        p.playVideo();
      } else if (playerCommand.type === 'pause') {
        p.pauseVideo();
      } else if (playerCommand.type === 'toggle') {
        setAutoplayBlocked(false);
        if (playback.status === 'playing') p.pauseVideo();
        else p.playVideo();
      } else if (playerCommand.type === 'seekBy') {
        const cur = p.getCurrentTime?.() ?? playback.currentTime;
        p.seekTo(Math.max(0, cur + (playerCommand.value ?? 0)), true);
      } else if (playerCommand.type === 'seekTo' && typeof playerCommand.value === 'number') {
        p.seekTo(Math.max(0, playerCommand.value), true);
      }
    } catch {
      // ignore if player not ready yet
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerCommand]);

  const handleUserGesturePlay = () => {
    setAutoplayBlocked(false);
    try {
      playerRef.current?.playVideo();
    } catch {
      // ignore
    }
  };

  // ==================== COMPACT WALL-TV VARIANT (LIVE INSIDE LIVING ROOM SCENE!) ====================
  if (variant === 'wall') {
    return (
      <div
        ref={screenWrapperRef}
        className="relative w-full h-full bg-[#090C1C] overflow-hidden group"
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={mountNodeRef} className="w-full h-full" />

        {playback.status === 'loading' && selectedVideo && (
          <div className="absolute inset-0 bg-[#0D1124]/85 flex flex-col items-center justify-center p-2 text-center pointer-events-none">
            <span className="text-[9px] font-pixel text-[#FFE6F2]">LOADING YOUTUBE...</span>
          </div>
        )}

        {autoplayBlocked && selectedVideo && (
          <button
            type="button"
            onClick={handleUserGesturePlay}
            className="absolute inset-0 bg-[#0D1124]/70 flex flex-col items-center justify-center gap-1 text-white"
          >
            <span className="w-9 h-9 rounded-full bg-[#FF0033] flex items-center justify-center shadow-lg">
              <Play className="w-4 h-4 fill-white ml-0.5" />
            </span>
            <span className="text-[8px] font-pixel text-[#FFE6F2]">CLICK TO PLAY</span>
          </button>
        )}

        {playback.status === 'error' && selectedVideo && (
          <div className="absolute inset-0 bg-[#12162F]/95 flex flex-col items-center justify-center p-2 text-center text-white gap-1">
            <AlertTriangle className="w-4 h-4 text-[#FFB8D6]" />
            <span className="text-[8px] font-bold leading-tight">Embed Blocked</span>
            {onExpandFullTv && (
              <button
                type="button"
                onClick={onExpandFullTv}
                className="px-2 py-0.5 rounded bg-[#FF6FAD] text-[8px] font-bold"
              >
                Open TV Menu
              </button>
            )}
          </div>
        )}

        {/* Quick hover corner button to expand full Smart TV controls */}
        {onExpandFullTv && playback.status !== 'error' && (
          <button
            type="button"
            onClick={onExpandFullTv}
            title="Open Full Smart TV & Remote"
            className="opacity-0 group-hover:opacity-100 transition absolute top-1 right-1 px-1.5 py-0.5 rounded bg-[#141936]/85 border border-[#FF9FCB]/60 text-[8px] font-bold text-[#FFE6F2]"
          >
            📺 Controls
          </button>
        )}
      </div>
    );
  }

  // ==================== FULL SMART TV DISPLAY VARIANT ====================
  const progressPct =
    playback.duration > 0
      ? Math.min(100, Math.max(0, (playback.currentTime / playback.duration) * 100))
      : 0;

  return (
    <div
      ref={screenWrapperRef}
      className="flex flex-col rounded-2xl overflow-hidden bg-[#10142A] border-2 border-[#3E4878] shadow-[0_0_40px_rgba(255,159,203,0.18)]"
    >
      {/* 16:9 Real Smart TV Viewport */}
      <div className="relative w-full aspect-video bg-[#0B0E1D] flex items-center justify-center overflow-hidden">
        {!living.tvPowerOn ? (
          <div className="text-center px-6 py-8">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#1D2342] border border-[#3C4678] flex items-center justify-center mb-3">
              <Tv className="w-6 h-6 text-[#FF9FCB]" />
            </div>
            <p className="font-pixel text-xs text-[#E2E6FF]">SMART TV IS OFF</p>
            <p className="text-[11px] text-[#8E98C6] mt-1">
              Press the Power button on the pastel remote to wake the TV.
            </p>
          </div>
        ) : !selectedVideo ? (
          <div className="text-center px-6 py-8 max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF0033] text-white text-xs font-bold mb-3">
              ▶ YouTube Smart TV Ready
            </div>
            <p className="font-pixel text-xs text-[#FFF8F5]">NO VIDEO LOADED YET</p>
            <p className="text-xs text-[#B6BFE6] mt-2 leading-relaxed">
              Paste any YouTube URL (<code className="text-[#FFAED2]">youtube.com/watch?v=...</code>,{' '}
              <code className="text-[#A8D8FF]">youtu.be/...</code>, or{' '}
              <code className="text-[#CDBBFF]">youtube.com/shorts/...</code>) or search below to play directly inside this TV.
            </p>
            {onFocusUrlInput && (
              <button
                type="button"
                onClick={onFocusUrlInput}
                className="mt-4 px-4 py-2 rounded-xl bg-[#FF9FCB] hover:bg-[#FF85BE] text-[#1E2444] text-xs font-bold transition"
              >
                🔗 Paste YouTube URL or Search
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Real Official YouTube IFrame Mount Node */}
            <div ref={mountNodeRef} className="w-full h-full" />

            {/* Loading State */}
            {playback.status === 'loading' && (
              <div className="absolute inset-0 bg-[#0D1124]/85 flex flex-col items-center justify-center gap-2 text-center p-4 pointer-events-none">
                <img
                  src={getYouTubeThumbnailUrl(selectedVideo.videoId)}
                  alt={selectedVideo.title}
                  className="w-36 h-20 object-cover rounded-xl border border-white/20 opacity-75"
                />
                <p className="font-pixel text-[11px] text-[#FFE6F2]">
                  LOADING VIDEO INSIDE TV...
                </p>
              </div>
            )}

            {/* Honest Browser Autoplay Restriction Recovery Overlay */}
            {autoplayBlocked && playback.status !== 'error' && (
              <div className="absolute inset-0 bg-[#0D1124]/75 flex flex-col items-center justify-center gap-3 text-center p-4">
                <button
                  type="button"
                  onClick={handleUserGesturePlay}
                  className="w-16 h-16 rounded-full bg-[#FF0033] hover:bg-[#E1002D] text-white flex items-center justify-center shadow-2xl transition transform hover:scale-105"
                  aria-label="Start YouTube Playback"
                >
                  <Play className="w-7 h-7 fill-white ml-1" />
                </button>
                <div>
                  <p className="font-pixel text-xs text-[#FFF8F5]">TAP TO START PLAYBACK</p>
                  <p className="text-[11px] text-[#C8D0F2] mt-1">
                    Your browser paused autoplay with sound — click Play to watch right inside the TV.
                  </p>
                </div>
              </div>
            )}

            {/* Honest Blocked / Private / Deleted / Restricted Overlay */}
            {playback.status === 'error' && (
              <div className="absolute inset-0 bg-[#12162F]/95 flex flex-col items-center justify-center text-center p-6">
                <AlertTriangle className="w-9 h-9 text-[#FFB8D6] mb-2" />
                <p className="font-pixel text-xs text-[#FFF8F5]">
                  EMBEDDED PLAYBACK UNAVAILABLE
                </p>
                <p className="text-xs text-[#CBD3F5] max-w-md mt-2 leading-relaxed">
                  {playback.errorMessage}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
                  <a
                    href={getYouTubeWatchUrl(selectedVideo.videoId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF0033] hover:bg-[#E0002D] text-white text-xs font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in YouTube
                  </a>
                  {onFocusUrlInput && (
                    <button
                      type="button"
                      onClick={onFocusUrlInput}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FFF8F5] text-xs font-bold"
                    >
                      Try Another Video
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Authentic Playback Control Bar */}
      {living.tvPowerOn && selectedVideo && (
        <div className="px-3.5 py-2.5 bg-[#171C3A] border-t border-[#343E6E] space-y-2 text-[#FFF8F5]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={selectedVideo.thumbnailUrl || getYouTubeThumbnailUrl(selectedVideo.videoId)}
                alt={selectedVideo.title}
                className="w-11 h-7 rounded-md object-cover border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{selectedVideo.title}</p>
                <p className="text-[10px] text-[#A8B4E0] truncate">
                  {selectedVideo.channel} ·{' '}
                  {playback.status === 'playing'
                    ? 'Playing inside TV'
                    : playback.status === 'paused'
                    ? 'Paused'
                    : playback.status === 'buffering'
                    ? 'Buffering...'
                    : playback.status === 'ended'
                    ? 'Ended'
                    : playback.status === 'error'
                    ? 'Embedding unavailable'
                    : autoplayBlocked
                    ? 'Autoplay paused — click Play'
                    : 'Ready'}
                </p>
              </div>
            </div>

            {playback.status === 'error' && (
              <a
                href={getYouTubeWatchUrl(selectedVideo.videoId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FF0033] text-[10px] font-bold text-white shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
                Open on YouTube
              </a>
            )}
          </div>

          {/* Interactive Seek Timeline */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-[#B7C1E8] w-10">
              {formatSeconds(playback.currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(playback.duration))}
              value={Math.min(
                Math.floor(playback.currentTime),
                Math.max(1, Math.floor(playback.duration))
              )}
              onChange={(e) => sendPlayerCommand('seekTo', Number(e.target.value))}
              disabled={playback.duration <= 0 || playback.status === 'error'}
              aria-label="YouTube playback timeline"
              className="flex-1 h-1.5 accent-[#FF6FAD] cursor-pointer"
              style={{
                background: `linear-gradient(to right, #FF6FAD ${progressPct}%, #323C6B ${progressPct}%)`,
              }}
            />
            <span className="text-[10px] font-mono text-[#B7C1E8] w-10 text-right">
              {playback.duration > 0 ? formatSeconds(playback.duration) : '--:--'}
            </span>
          </div>

          {/* Playback & Volume Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => sendPlayerCommand('seekBy', -10)}
                disabled={playback.status === 'error'}
                title="Back 10s"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => sendPlayerCommand('toggle')}
                disabled={playback.status === 'error'}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#FF589E] disabled:opacity-40 text-white text-xs font-bold"
              >
                {playback.status === 'playing' ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Play
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => sendPlayerCommand('seekBy', 10)}
                disabled={playback.status === 'error'}
                title="Forward 10s"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              {living.videoQueue.length >= 2 && (
                <button
                  type="button"
                  onClick={() => playNextInQueue()}
                  title="Next video in queue"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                >
                  <SkipForward className="w-3.5 h-3.5" /> Next
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                title={living.muted ? 'Unmute' : 'Mute'}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                {living.muted || living.volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#FF9FCB]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#A8D8FF]" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={living.muted ? 0 : living.volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="TV volume"
                className="w-20 h-1.5 accent-[#A8D8FF] cursor-pointer"
              />
              <button
                type="button"
                onClick={handleFullscreenToggle}
                title="Toggle Fullscreen"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

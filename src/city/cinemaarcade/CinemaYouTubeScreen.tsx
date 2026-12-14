import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Power,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getYouTubeWatchUrl, parseYouTubeUrl } from '../../livingroom/YouTubeUrlParser';

interface YTPlayer {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (sec: number, allowSeekAhead: boolean) => void;
  setVolume: (vol: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number; target: YTPlayer }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number; CUED: number };
}

let cinemaYtPromise: Promise<YTGlobal> | null = null;

function loadOfficialYouTubeApi(): Promise<YTGlobal> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  const w = window as unknown as { YT?: YTGlobal; onYouTubeIframeAPIReady?: () => void };
  if (w.YT && typeof w.YT.Player === 'function') return Promise.resolve(w.YT);
  if (cinemaYtPromise) return cinemaYtPromise;

  cinemaYtPromise = new Promise<YTGlobal>((resolve, reject) => {
    let settled = false;
    const done = (yt: YTGlobal) => {
      if (settled) return;
      settled = true;
      window.clearInterval(poll);
      window.clearTimeout(timer);
      resolve(yt);
    };

    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      if (w.YT && typeof w.YT.Player === 'function') done(w.YT);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => {
        if (!settled) {
          settled = true;
          cinemaYtPromise = null;
          reject(new Error('Unable to load YouTube IFrame API (network or blocker).'));
        }
      };
      document.head.appendChild(s);
    }

    const poll = window.setInterval(() => {
      if (w.YT && typeof w.YT.Player === 'function') done(w.YT);
    }, 180);

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cinemaYtPromise = null;
        reject(new Error('YouTube IFrame API timed out. Check network connection.'));
      }
    }, 9000);
  });

  return cinemaYtPromise;
}

function explainYtError(code: number): string {
  if (code === 2) return 'Invalid YouTube video ID or URL.';
  if (code === 5) return 'Browser HTML5 player could not decode this YouTube stream.';
  if (code === 100) return 'This video is private, deleted, or unavailable on YouTube.';
  if (code === 101 || code === 150) {
    return 'The uploader disabled embedded playback for this video. Use "Open on YouTube" below to watch it directly.';
  }
  return 'YouTube could not embed this video right now. You can open it directly on YouTube.';
}

export interface CinemaYouTubeScreenProps {
  powerOn: boolean;
  videoId: string | null;
  volume: number;
  muted: boolean;
  screenMode: 'standard' | 'wide' | 'imax';
  playToggleCounter: number;
  onSelectVideoId: (id: string | null) => void;
  onPlaybackChange: (playing: boolean) => void;
  onTogglePower: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
}

export const CinemaYouTubeScreen: React.FC<CinemaYouTubeScreenProps> = ({
  powerOn,
  videoId,
  volume,
  muted,
  screenMode,
  playToggleCounter,
  onSelectVideoId,
  onPlaybackChange,
  onTogglePower,
  onVolumeChange,
  onToggleMute,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountElRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const lastToggleRef = useRef(playToggleCounter);

  // Create or update official YouTube IFrame player directly inside the cinema screen
  useEffect(() => {
    if (!powerOn || !videoId) {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      setStatus('idle');
      setErrorMsg(null);
      setCurrentTime(0);
      setDuration(0);
      onPlaybackChange(false);
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setErrorMsg(null);

    loadOfficialYouTubeApi()
      .then((YT) => {
        if (cancelled || !mountElRef.current) return;
        if (playerRef.current) {
          try {
            playerRef.current.loadVideoById(videoId);
            return;
          } catch {
            try {
              playerRef.current.destroy();
            } catch {
              // ignore
            }
            playerRef.current = null;
          }
        }
        mountElRef.current.innerHTML = '';
        const host = document.createElement('div');
        host.style.width = '100%';
        host.style.height = '100%';
        mountElRef.current.appendChild(host);

        playerRef.current = new YT.Player(host, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (cancelled) return;
              e.target.setVolume(volume);
              if (muted) e.target.mute();
              else e.target.unMute();
              setDuration(e.target.getDuration() || 0);
              setStatus('playing');
              onPlaybackChange(true);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              if (e.data === YT.PlayerState.PLAYING) {
                setStatus('playing');
                setDuration(e.target.getDuration() || 0);
                onPlaybackChange(true);
              } else if (e.data === YT.PlayerState.PAUSED) {
                setStatus('paused');
                onPlaybackChange(false);
              } else if (e.data === YT.PlayerState.ENDED) {
                setStatus('ended');
                onPlaybackChange(false);
              } else if (e.data === YT.PlayerState.BUFFERING) {
                setStatus('loading');
              }
            },
            onError: (e) => {
              if (cancelled) return;
              setStatus('error');
              setErrorMsg(explainYtError(e.data));
              onPlaybackChange(false);
            },
          },
        });
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setStatus('error');
        setErrorMsg(err.message);
        onPlaybackChange(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [powerOn, videoId]);

  // Cleanup player on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, []);

  // Sync volume & mute from Cinema Remote
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    try {
      p.setVolume(volume);
      if (muted) p.mute();
      else p.unMute();
    } catch {
      // ignore if player not ready yet
    }
  }, [volume, muted]);

  // Sync Play/Pause trigger from Cinema Remote
  useEffect(() => {
    if (playToggleCounter === lastToggleRef.current) return;
    lastToggleRef.current = playToggleCounter;
    const p = playerRef.current;
    if (!p) return;
    try {
      if (status === 'playing') p.pauseVideo();
      else p.playVideo();
    } catch {
      // ignore
    }
  }, [playToggleCounter, status]);

  // Live playback progress timer
  useEffect(() => {
    if (status !== 'playing' && status !== 'paused') return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        setCurrentTime(p.getCurrentTime() || 0);
        const dur = p.getDuration() || 0;
        if (dur > 0) setDuration(dur);
      } catch {
        // ignore
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [status]);

  const handleLoadUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYouTubeUrl(urlInput);
    if (!parsed) {
      setInputError('Please paste a valid YouTube link (youtube.com/watch?v=..., youtu.be/..., or 11-char ID).');
      return;
    }
    setInputError(null);
    if (!powerOn) onTogglePower();
    onSelectVideoId(parsed);
  };

  const handleTogglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (status === 'playing') p.pauseVideo();
    else p.playVideo();
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sec = Number(e.target.value);
    setCurrentTime(sec);
    try {
      playerRef.current?.seekTo(sec, true);
    } catch {
      // ignore
    }
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className={`w-full h-full rounded-2xl overflow-hidden flex flex-col border-4 border-[#DFC088] shadow-[0_0_40px_rgba(205,187,255,0.45)] bg-[#0E1329] text-white ${
        screenMode === 'imax' ? 'ring-4 ring-[#FF85B8]/60' : ''
      }`}
    >
      {/* Top 4K Screen URL & Control Strip */}
      <form
        onSubmit={handleLoadUrl}
        className="px-2.5 py-1.5 bg-[#151D3D]/95 border-b border-[#DFC088]/40 flex items-center gap-1.5"
      >
        <Film className="w-3.5 h-3.5 text-[#FF9FCB] shrink-0" />
        <input
          type="text"
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            setInputError(null);
          }}
          placeholder="Paste YouTube URL or Video ID (youtube.com/watch?v=... or youtu.be/...)"
          className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-[#0B1024] border border-[#5B689C] text-[11px] text-white placeholder-[#8D98C4] outline-none focus:border-[#FF9FCB]"
        />
        <button
          type="submit"
          className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[8px] shrink-0 hover:bg-[#FF85B8]"
        >
          PLAY
        </button>
        {videoId && (
          <button
            type="button"
            onClick={() => onSelectVideoId(null)}
            title="Close video & return to cinema idle screen"
            className="p-1 rounded-lg bg-[#232D58] hover:bg-rose-500/80"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={onTogglePower}
          title={powerOn ? 'Power Off Cinema Screen' : 'Power On Cinema Screen'}
          className={`p-1 rounded-lg ${powerOn ? 'bg-emerald-500/80' : 'bg-rose-500/80'}`}
        >
          <Power className="w-3.5 h-3.5" />
        </button>
      </form>

      {inputError && (
        <div className="px-3 py-1 bg-rose-950/90 text-rose-200 text-[10px] font-medium">
          {inputError}
        </div>
      )}

      {/* Actual 4K Embedded YouTube Display Area */}
      <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
        {!powerOn ? (
          <div className="text-center p-4">
            <p className="font-pixel text-[10px] text-[#6B76A4]">CINEMA SCREEN OFF</p>
            <p className="text-[11px] text-[#4C5682] mt-1">
              Use the Cinema Remote or press Power to illuminate the 4K screen.
            </p>
          </div>
        ) : !videoId ? (
          <div className="w-full h-full bg-gradient-to-br from-[#192045] via-[#271F4F] to-[#141A36] flex flex-col items-center justify-center p-4 text-center">
            <span className="font-pixel text-[9px] px-3 py-1 rounded-full bg-[#FF6FAD]/20 border border-[#FF9FCB]/50 text-[#FFB3D9] mb-2">
              PASTEL CINEMA · 4K PRIVATE SCREEN ({screenMode.toUpperCase()})
            </span>
            <p className="text-sm font-bold text-white">Paste any YouTube URL above to watch live here ♡</p>
            <p className="text-[11px] text-[#B8C2EA] mt-1 max-w-md">
              Plays directly inside this cinema screen via the official YouTube IFrame Player API. Grab popcorn,
              recline in any velvet seat &amp; dim the lights!
            </p>
          </div>
        ) : (
          <>
            <div ref={mountElRef} className="w-full h-full" />
            {status === 'loading' && (
              <div className="absolute inset-0 bg-[#0D132B]/80 flex items-center justify-center pointer-events-none">
                <span className="font-pixel text-[9px] text-[#FFB3D9] animate-pulse">
                  LOADING OFFICIAL YOUTUBE PLAYER...
                </span>
              </div>
            )}
            {status === 'error' && (
              <div className="absolute inset-0 bg-[#141936]/95 flex flex-col items-center justify-center p-4 text-center gap-2">
                <AlertTriangle className="w-7 h-7 text-amber-300" />
                <p className="text-xs font-bold text-amber-100 max-w-md">{errorMsg}</p>
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={getYouTubeWatchUrl(videoId)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" /> OPEN ON YOUTUBE
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectVideoId(null)}
                    className="px-3 py-1.5 rounded-xl bg-[#27325F] text-white text-[10px] font-bold"
                  >
                    Change Video
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Playback Progress & Volume Controls */}
      {powerOn && videoId && status !== 'error' && (
        <div className="px-2.5 py-1.5 bg-[#151D3D]/95 border-t border-[#DFC088]/30 flex items-center gap-2 text-[10px]">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="p-1 rounded-lg bg-[#FF6FAD] text-white"
            aria-label={status === 'playing' ? 'Pause video' : 'Play video'}
          >
            {status === 'playing' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <span className="font-mono text-[#D5DCF8] shrink-0">
            {fmt(currentTime)} / {fmt(duration)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            value={Math.floor(currentTime)}
            onChange={handleSeek}
            className="flex-1 accent-[#FF85B8] h-1.5"
          />
          <button type="button" onClick={onToggleMute} className="p-1 rounded-lg bg-[#242F5C]">
            {muted || volume === 0 ? <VolumeX className="w-3 h-3 text-rose-300" /> : <Volume2 className="w-3 h-3 text-emerald-300" />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-16 accent-[#CDBBFF] h-1.5"
          />
          <button
            type="button"
            onClick={handleFullscreen}
            className="p-1 rounded-lg bg-[#242F5C]"
            aria-label="Toggle cinema fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Bookmark,
  Clock,
  ExternalLink,
  History,
  Link2,
  Loader2,
  Play,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  YouTubeVideoItem,
  formatYouTubeIsoDuration,
  getOfficialYouTubeThumb,
  getOfficialYouTubeWatchUrl,
  parseYouTubeVideoId,
  useTheatre,
} from './MovieNightSystem';

interface YouTubeSearchProps {
  onFeedback?: (msg: string) => void;
}

const YOUTUBE_API_KEY: string =
  ((import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_YOUTUBE_API_KEY ?? ''
  ).trim();

/**
 * 100% Real YouTube-Powered Cinema Hub:
 * - Zero preloaded demo videos, zero hardcoded thumbnails, zero fake search results.
 * - Clean centered empty state ("YOUR CINEMA, YOUR YOUTUBE") until user searches or pastes a URL.
 * - Uses official YouTube Data API v3 (reading VITE_YOUTUBE_API_KEY from env) with real durations,
 *   quota/error handling, and an honest external YouTube Search fallback when no API key is set.
 * - Real watch history (with per-item delete & clear all) and saved videos, starting 100% empty.
 */
export const YouTubeSearch: React.FC<YouTubeSearchProps> = ({ onFeedback }) => {
  const {
    theatre,
    selectVideoToPlay,
    toggleSaveVideo,
    removeWatchHistoryItem,
    clearWatchHistory,
  } = useTheatre();

  const [subTab, setSubTab] = useState<'search' | 'history' | 'saved'>('search');
  const [query, setQuery] = useState('');
  const [lastSearchedQuery, setLastSearchedQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [resolvingUrl, setResolvingUrl] = useState(false);

  const [apiResults, setApiResults] = useState<YouTubeVideoItem[] | null>(null);
  const [searchingApi, setSearchingApi] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchFallbackQuery, setSearchFallbackQuery] = useState<string | null>(null);

  const handleLoadPastedUrl = async (rawInput: string) => {
    setUrlError(null);
    const id = parseYouTubeVideoId(rawInput);
    if (!id) {
      setUrlError(
        'Please paste a valid YouTube link (youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/..., or youtube.com/embed/...) or an 11-character video ID.'
      );
      return;
    }

    setResolvingUrl(true);
    let title = `YouTube Video (${id})`;
    let channel = 'YouTube';

    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        getOfficialYouTubeWatchUrl(id)
      )}&format=json`;
      const res = await fetch(oembedUrl);
      if (res.ok) {
        const data = (await res.json()) as { title?: string; author_name?: string };
        if (data.title) title = data.title;
        if (data.author_name) channel = data.author_name;
      }
    } catch {
      // Official IFrame Player still loads directly by ID even if oEmbed is unreachable
    } finally {
      setResolvingUrl(false);
    }

    const video: YouTubeVideoItem = {
      videoId: id,
      title,
      channel,
      thumbnailUrl: getOfficialYouTubeThumb(id),
    };
    selectVideoToPlay(video);
    setUrlInput('');
    onFeedback?.(`Loading "${title}" on the 4K Cinema Screen 🎬`);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchError(null);
    setSearchFallbackQuery(null);
    setUrlError(null);

    if (!q) {
      setApiResults(null);
      setLastSearchedQuery('');
      return;
    }

    // If user pasted a direct YouTube link into the search field, play it right away!
    const directId = parseYouTubeVideoId(q);
    if (directId) {
      await handleLoadPastedUrl(q);
      return;
    }

    setSubTab('search');
    setLastSearchedQuery(q);

    if (!YOUTUBE_API_KEY) {
      setApiResults(null);
      setSearchFallbackQuery(q);
      return;
    }

    setSearchingApi(true);
    try {
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=8&q=${encodeURIComponent(
        q
      )}&key=${encodeURIComponent(YOUTUBE_API_KEY)}`;
      const res = await fetch(searchUrl);

      if (!res.ok) {
        let quotaMsg = `YouTube Search API returned HTTP ${res.status}.`;
        try {
          const errBody = (await res.json()) as {
            error?: { errors?: { reason?: string }[]; message?: string };
          };
          const reason = errBody.error?.errors?.[0]?.reason;
          if (res.status === 403 && reason === 'quotaExceeded') {
            quotaMsg =
              'YouTube Data API daily quota has been reached for this key. Use "Open Search on YouTube" below and paste any video link to watch immediately.';
          } else if (errBody.error?.message) {
            quotaMsg = errBody.error.message;
          }
        } catch {
          // keep default error message
        }
        setApiResults(null);
        setSearchError(quotaMsg);
        setSearchFallbackQuery(q);
        return;
      }

      const data = (await res.json()) as {
        items?: {
          id?: { videoId?: string };
          snippet?: {
            title?: string;
            channelTitle?: string;
            thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
          };
        }[];
      };

      const rawItems = (data.items ?? []).filter((item) => Boolean(item.id?.videoId));
      const ids = rawItems.map((i) => i.id!.videoId!).join(',');

      // Fetch real durations from official YouTube videos.list endpoint when available
      const durationMap = new Map<string, string>();
      if (ids) {
        try {
          const detailUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${encodeURIComponent(
            ids
          )}&key=${encodeURIComponent(YOUTUBE_API_KEY)}`;
          const detailRes = await fetch(detailUrl);
          if (detailRes.ok) {
            const detailData = (await detailRes.json()) as {
              items?: { id?: string; contentDetails?: { duration?: string } }[];
            };
            for (const d of detailData.items ?? []) {
              const formatted = formatYouTubeIsoDuration(d.contentDetails?.duration);
              if (d.id && formatted) durationMap.set(d.id, formatted);
            }
          }
        } catch {
          // durations are optional enhancement
        }
      }

      const mapped: YouTubeVideoItem[] = rawItems.map((item) => {
        const vid = item.id!.videoId!;
        return {
          videoId: vid,
          title: item.snippet?.title ?? 'YouTube Video',
          channel: item.snippet?.channelTitle ?? 'YouTube',
          thumbnailUrl:
            item.snippet?.thumbnails?.high?.url ??
            item.snippet?.thumbnails?.medium?.url ??
            getOfficialYouTubeThumb(vid),
          durationLabel: durationMap.get(vid),
        };
      });

      setApiResults(mapped);
    } catch {
      setApiResults(null);
      setSearchError(
        'Could not connect to YouTube Data API right now. Open your search directly on YouTube below and paste any video link to play.'
      );
      setSearchFallbackQuery(q);
    } finally {
      setSearchingApi(false);
    }
  };

  const isSaved = (id: string) => theatre.savedVideos.some((v) => v.videoId === id);

  return (
    <div className="space-y-4 text-xs text-[#FFF8F5]">
      {/* Sub-Navigation Bar (Search / Real History / Saved) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF0033] text-white font-bold text-[11px] shadow-sm">
            <Play className="w-3 h-3 fill-white" /> YouTube
          </span>
          <span className="font-pixel text-[11px] text-[#FFE6F2]">
            PERSONAL YOUTUBE CINEMA
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'search', label: 'Search & Play', icon: <Search className="w-3 h-3" /> },
              {
                id: 'history',
                label: `History (${theatre.watchHistory.length})`,
                icon: <History className="w-3 h-3" />,
              },
              {
                id: 'saved',
                label: `Saved (${theatre.savedVideos.length})`,
                icon: <Bookmark className="w-3 h-3" />,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition ${
                subTab === t.id
                  ? 'bg-[#FF6FAD] text-white shadow'
                  : 'bg-white/10 text-[#D9EEFF] hover:bg-white/20'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUB-TAB 1: CLEAN YOUTUBE EMPTY STATE + REAL SEARCH & URL PASTE */}
      {subTab === 'search' && (
        <div className="space-y-4">
          {/* Grand Centered Cinematic Stage with Clean Empty State & Inputs */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#131834] via-[#211A44] to-[#111936] border-2 border-[#FF9FCB]/45 shadow-[0_16px_50px_rgba(8,10,28,0.6)] p-5 sm:p-8"
          >
            {/* Subtle Ambient Cinema Glow */}
            <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-[#FF6FAD]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-12 w-72 h-44 rounded-full bg-[#75BDF5]/18 blur-3xl" />

            <div className="relative z-10 max-w-2xl mx-auto text-center space-y-5">
              {/* Elegant YouTube Cinema Emblem */}
              <div className="flex flex-col items-center gap-2.5">
                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-16 h-11 rounded-2xl bg-[#FF0033] flex items-center justify-center shadow-[0_0_28px_rgba(255,0,51,0.5)] border border-white/25"
                >
                  <Play className="w-7 h-7 text-white fill-white ml-0.5" />
                </motion.div>

                <h3 className="font-pixel text-base sm:text-xl tracking-wide text-white drop-shadow-[0_2px_14px_rgba(255,159,203,0.45)]">
                  YOUR CINEMA, YOUR YOUTUBE
                </h3>
                <p className="text-xs sm:text-sm text-[#D9EEFF]/90 max-w-lg">
                  Search for something you love or paste a YouTube link to begin.
                </p>
              </div>

              {/* Prominent YouTube Search Form */}
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-[#A8D8FF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search YouTube videos..."
                    className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#0D1126]/90 border border-[#A8D8FF]/45 text-white placeholder-[#94A3B8] text-xs sm:text-sm focus:outline-none focus:border-[#FF9FCB] focus:ring-2 focus:ring-[#FF9FCB]/30"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searchingApi}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#75BDF5] to-[#CDBBFF] hover:brightness-105 text-[#141830] font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60"
                >
                  {searchingApi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" /> Search
                    </>
                  )}
                </button>
              </form>

              {/* Prominent Paste YouTube URL Input */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/10">
                <div className="flex-1 relative">
                  <Link2 className="w-4 h-4 text-[#FF9FCB] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      setUrlError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && urlInput.trim()) {
                        e.preventDefault();
                        void handleLoadPastedUrl(urlInput);
                      }
                    }}
                    placeholder="Paste YouTube URL (youtube.com/watch?v=..., youtu.be/..., shorts/...)"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#0D1126]/90 border border-[#FF9FCB]/45 text-white placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#FF6FAD]"
                  />
                </div>
                <button
                  type="button"
                  disabled={resolvingUrl || !urlInput.trim()}
                  onClick={() => void handleLoadPastedUrl(urlInput)}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] hover:brightness-105 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-45"
                >
                  {resolvingUrl ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading...
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white" /> Play on Cinema Screen
                    </>
                  )}
                </button>
                <a
                  href={
                    query.trim()
                      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim())}`
                      : 'https://www.youtube.com/'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-2xl bg-[#FF0033] hover:bg-[#E0002D] text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open YouTube
                </a>
              </div>

              {/* Validation Error */}
              {urlError && (
                <div className="flex items-start gap-2 text-left text-[11px] text-[#FDA4AF] bg-[#3B1829]/90 px-3.5 py-2.5 rounded-2xl border border-[#FF6FAD]/45">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{urlError}</span>
                </div>
              )}

              {/* API Error or Quota Exceeded Notice */}
              {searchError && (
                <div className="flex items-start gap-2 text-left text-[11px] text-[#FDE68A] bg-[#2D2246]/90 px-3.5 py-2.5 rounded-2xl border border-[#FDE68A]/40">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{searchError}</span>
                </div>
              )}

              {/* Honest No-API-Key External YouTube Search Fallback (ZERO fake search results!) */}
              {searchFallbackQuery && (
                <div className="p-4 rounded-2xl bg-[#111733]/95 border border-[#75BDF5]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                  <div>
                    <p className="font-bold text-xs text-white">
                      {searchError
                        ? `Search "${searchFallbackQuery}" directly on YouTube`
                        : `Open "${searchFallbackQuery}" on YouTube`}
                    </p>
                    <p className="text-[11px] text-[#B6C5EE] mt-0.5">
                      {YOUTUBE_API_KEY
                        ? 'Browse your search on YouTube, copy any video URL, and paste it above to play on the 4K screen.'
                        : 'Configure VITE_YOUTUBE_API_KEY for live in-cinema search results, or open your real search on YouTube and paste any video link above.'}
                    </p>
                  </div>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      searchFallbackQuery
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#FF0033] hover:bg-[#E0002D] text-white font-bold text-xs flex items-center gap-1.5 shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Search on YouTube ↗
                  </a>
                </div>
              )}
            </div>
          </motion.div>

          {/* REAL YOUTUBE DATA API v3 SEARCH RESULTS (ONLY rendered after an actual API search!) */}
          {apiResults !== null && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-pixel text-[10px] text-[#A8D8FF]">
                  YOUTUBE RESULTS FOR &ldquo;{lastSearchedQuery}&rdquo; ({apiResults.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setApiResults(null);
                    setQuery('');
                    setLastSearchedQuery('');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] text-[#FFE6F2] font-bold"
                >
                  <X className="w-3 h-3" /> Clear Results
                </button>
              </div>

              {apiResults.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#181E3B] border border-white/15 text-center space-y-2.5">
                  <p className="text-xs text-[#D9EEFF]">
                    No embeddable YouTube videos were found for &ldquo;{lastSearchedQuery}&rdquo;.
                  </p>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      lastSearchedQuery
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF0033] text-white font-bold text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Search on YouTube ↗
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {apiResults.map((video) => {
                    const saved = isSaved(video.videoId);
                    const isCurrent = theatre.selectedVideo?.videoId === video.videoId;
                    return (
                      <div
                        key={video.videoId}
                        className={`rounded-2xl overflow-hidden bg-[#181E3B] border transition flex flex-col ${
                          isCurrent
                            ? 'border-[#FF6FAD] ring-2 ring-[#FF6FAD]/40'
                            : 'border-white/15 hover:border-[#A8D8FF]/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            selectVideoToPlay(video);
                            onFeedback?.(`Loading "${video.title}" on the 4K Cinema Screen 🎬`);
                          }}
                          className="relative aspect-video w-full bg-[#0C1022] overflow-hidden group text-left"
                        >
                          <img
                            src={video.thumbnailUrl ?? getOfficialYouTubeThumb(video.videoId)}
                            alt={video.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          <div className="absolute inset-0 bg-black/25 group-hover:bg-black/45 transition flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-[#FF0033]/90 text-white flex items-center justify-center shadow-lg">
                              <Play className="w-4 h-4 fill-white ml-0.5" />
                            </div>
                          </div>
                          {video.durationLabel && (
                            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-bold text-white">
                              {video.durationLabel}
                            </span>
                          )}
                        </button>
                        <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <p className="font-bold text-[11px] text-white line-clamp-2 leading-snug">
                              {video.title}
                            </p>
                            <p className="text-[10px] text-[#A8D8FF] mt-0.5 truncate">
                              {video.channel}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/10">
                            <button
                              type="button"
                              onClick={() => {
                                selectVideoToPlay(video);
                                onFeedback?.(`Loading "${video.title}" 🎬`);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-bold text-[10px]"
                            >
                              {isCurrent ? 'Loaded' : '▶ Watch'}
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => toggleSaveVideo(video)}
                                className={`p-1 rounded-lg text-[10px] ${
                                  saved ? 'bg-[#CDBBFF] text-[#141830]' : 'bg-white/10 text-white'
                                }`}
                                title={saved ? 'Unsave Video' : 'Save Video'}
                              >
                                <Bookmark className="w-3 h-3" />
                              </button>
                              <a
                                href={getOfficialYouTubeWatchUrl(video.videoId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                                title="Open on YouTube"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: REAL WATCH HISTORY (EMPTY FOR NEW USERS, INDIVIDUAL REMOVE + CLEAR ALL) */}
      {subTab === 'history' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px] text-[#A8D8FF]">
              RECENTLY WATCHED ({theatre.watchHistory.length})
            </p>
            {theatre.watchHistory.length > 0 && (
              <button
                type="button"
                onClick={clearWatchHistory}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#FDA4AF] text-[10px] font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear History
              </button>
            )}
          </div>
          {theatre.watchHistory.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#161C38]/90 border border-white/10 text-center space-y-2">
              <History className="w-7 h-7 text-[#A8D8FF]/70 mx-auto" />
              <p className="font-bold text-xs text-white">No watch history yet</p>
              <p className="text-[11px] text-[#B6C5EE] max-w-md mx-auto">
                Videos you actually play on your cinema screen will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {theatre.watchHistory.map((h) => {
                const saved = isSaved(h.videoId);
                return (
                  <div
                    key={`${h.videoId}-${h.watchedAt}`}
                    className="p-2.5 rounded-2xl bg-[#181E3B] border border-white/15 flex items-center gap-3"
                  >
                    <img
                      src={getOfficialYouTubeThumb(h.videoId)}
                      alt={h.title}
                      className="w-24 aspect-video rounded-lg object-cover shrink-0 bg-black"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[11px] text-white truncate">{h.title}</p>
                      <p className="text-[10px] text-[#A8D8FF] truncate">{h.channel}</p>
                      <p className="text-[9px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" /> Watched at {h.watchedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          selectVideoToPlay({
                            videoId: h.videoId,
                            title: h.title,
                            channel: h.channel,
                            thumbnailUrl: getOfficialYouTubeThumb(h.videoId),
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px]"
                      >
                        ▶ Play
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleSaveVideo({
                            videoId: h.videoId,
                            title: h.title,
                            channel: h.channel,
                            thumbnailUrl: getOfficialYouTubeThumb(h.videoId),
                          })
                        }
                        className={`p-1.5 rounded-xl ${
                          saved ? 'bg-[#CDBBFF] text-[#141830]' : 'bg-white/10 text-white'
                        }`}
                        title={saved ? 'Unsave Video' : 'Save Video'}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWatchHistoryItem(h.videoId)}
                        className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDA4AF]"
                        title="Remove from history"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: SAVED VIDEOS (EMPTY FOR NEW USERS) */}
      {subTab === 'saved' && (
        <div className="space-y-3">
          <p className="font-pixel text-[10px] text-[#A8D8FF]">
            SAVED VIDEOS ({theatre.savedVideos.length})
          </p>
          {theatre.savedVideos.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#161C38]/90 border border-white/10 text-center space-y-2">
              <Bookmark className="w-7 h-7 text-[#FF9FCB]/75 mx-auto" />
              <p className="font-bold text-xs text-white">No saved videos yet</p>
              <p className="text-[11px] text-[#B6C5EE] max-w-md mx-auto">
                Bookmark any video you watch or find via search to keep it in your personal cinema collection.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {theatre.savedVideos.map((v) => (
                <div
                  key={v.videoId}
                  className="p-2.5 rounded-2xl bg-[#181E3B] border border-white/15 flex items-center gap-3"
                >
                  <img
                    src={v.thumbnailUrl ?? getOfficialYouTubeThumb(v.videoId)}
                    alt={v.title}
                    className="w-24 aspect-video rounded-lg object-cover shrink-0 bg-black"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[11px] text-white truncate">{v.title}</p>
                    <p className="text-[10px] text-[#A8D8FF] truncate">{v.channel}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => selectVideoToPlay(v)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px]"
                    >
                      ▶ Play
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaveVideo(v)}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDA4AF]"
                      title="Unsave video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

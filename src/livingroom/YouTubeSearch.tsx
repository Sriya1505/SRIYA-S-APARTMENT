import React, { useState } from 'react';
import { Bookmark, Link2, Play, Plus, Search } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { LivingYouTubeVideo, useLivingRoom } from './LivingRoomContext';
import { fetchYouTubeVideoMetadata, searchYouTubeVideos } from './YouTubeService';
import { looksLikeUrl, parseYouTubeUrl } from './YouTubeUrlParser';

interface LivingYouTubeSearchProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

/**
 * Dedicated YouTube URL Paste + Secure Backend Search Panel for Sriya's Living Room Smart TV.
 * - Never exposes any private API key in frontend code.
 * - Never redirects away to YouTube for normal playback — always loads directly inside the apartment TV.
 * - Supports direct URL playback (watch?v=, youtu.be/, shorts/, embed/) without requiring any API key.
 * - Calls secure backend `/api/youtube/search?q=...` for real keyword search results.
 */
export const YouTubeSearch: React.FC<LivingYouTubeSearchProps> = ({ inputRef }) => {
  const { pushToast, recordActivity } = useApartment();
  const { living, loadYouTubeVideo, clearSelectedVideo, toggleSaveVideo, addToQueue } =
    useLivingRoom();

  const [urlInput, setUrlInput] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [searching, setSearching] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<LivingYouTubeVideo[]>([]);

  const isSaved = (id: string) => living.savedVideos.some((v) => v.videoId === id);

  const playVideoIdInTv = async (videoId: string) => {
    setLoadingUrl(true);
    setUrlError(null);
    try {
      const meta = await fetchYouTubeVideoMetadata(videoId);
      const item: LivingYouTubeVideo = {
        videoId: meta.videoId,
        title: meta.title,
        channel: meta.channel,
        thumbnailUrl: meta.thumbnailUrl,
        addedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      loadYouTubeVideo(item);
      setUrlInput('');
      pushToast('📺', `Playing "${item.title}" inside your Living Room TV!`);
      recordActivity(`Watched "${item.title}" on Living Room Smart TV`);
    } finally {
      setLoadingUrl(false);
    }
  };

  const handlePasteUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    const raw = urlInput.trim();
    if (!raw) {
      setUrlError(
        'Paste a YouTube link (youtube.com/watch?v=..., youtu.be/..., or youtube.com/shorts/...).'
      );
      return;
    }

    const parsedId = parseYouTubeUrl(raw);
    if (!parsedId) {
      setUrlError(
        'Invalid YouTube URL or video ID. Supported formats: youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/..., or an 11-character video ID.'
      );
      return;
    }

    await playVideoIdInTv(parsedId);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchMessage(null);
    const raw = searchInput.trim();
    if (!raw) {
      setSearchMessage('Type a search term to search YouTube.');
      return;
    }

    // If user pasted a URL into the search box, seamlessly play it inside the TV!
    const maybeId = parseYouTubeUrl(raw);
    if (maybeId && looksLikeUrl(raw)) {
      setSearchInput('');
      await playVideoIdInTv(maybeId);
      return;
    }

    setSearching(true);
    try {
      const res = await searchYouTubeVideos(raw);
      if (!res.ok) {
        setSearchResults([]);
        setSearchMessage(res.message ?? 'YouTube search is currently unavailable.');
        return;
      }

      const mapped: LivingYouTubeVideo[] = res.items.map((item) => ({
        videoId: item.videoId,
        title: item.title,
        channel: item.channel,
        thumbnailUrl: item.thumbnailUrl,
        addedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }));
      setSearchResults(mapped);
      if (mapped.length === 0) {
        setSearchMessage(res.message ?? `No embeddable YouTube videos found for "${raw}".`);
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-white/8 border border-white/12 space-y-3.5">
      {/* 1. Direct Paste YouTube URL -> Plays immediately inside the TV (zero API key needed!) */}
      <form onSubmit={handlePasteUrlSubmit} className="space-y-1.5">
        <label className="text-[10px] font-pixel text-[#FF9FCB] block">
          PASTE YOUTUBE URL (PLAYS DIRECTLY INSIDE TV)
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-[#FF9FCB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setUrlError(null);
              }}
              placeholder="Paste youtube.com/watch?v=..., youtu.be/..., or youtube.com/shorts/..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#11152D] border border-[#4A568E] text-xs text-[#FFF8F5] placeholder-[#8E98C6] outline-none focus:border-[#FF9FCB]"
            />
          </div>
          <button
            type="submit"
            disabled={loadingUrl}
            className="px-4 py-2 rounded-xl bg-[#FF6FAD] hover:bg-[#FF589E] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {loadingUrl ? 'Loading...' : 'Play in TV'}
          </button>
        </div>
        {urlError && (
          <p className="text-xs text-[#FFB3CF] bg-[#FF6FAD]/15 border border-[#FF6FAD]/35 rounded-xl px-3 py-2">
            {urlError}
          </p>
        )}
      </form>

      {/* 2. Secure Backend YouTube Search (reads server env YOUTUBE_API_KEY, never client key) */}
      <form
        onSubmit={handleSearchSubmit}
        className="space-y-1.5 pt-2.5 border-t border-white/10"
      >
        <label className="text-[10px] font-pixel text-[#A8D8FF] block">
          SEARCH YOUTUBE VIDEOS (VIA SECURE BACKEND API)
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A8D8FF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search real YouTube videos (e.g. cozy lofi rain, piano study)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#11152D] border border-[#4A568E] text-xs text-[#FFF8F5] placeholder-[#8E98C6] outline-none focus:border-[#A8D8FF]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-4 py-2 rounded-xl bg-[#4F9CF9] hover:bg-[#3B82F6] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            {searching ? 'Searching...' : 'Search'}
          </button>
        </div>
        {searchMessage && (
          <div className="p-3 rounded-xl bg-[#131836] border border-[#A8D8FF]/35 text-xs text-[#D9EEFF] leading-relaxed">
            {searchMessage}
          </div>
        )}
      </form>

      {/* Real Search Results Grid */}
      {searchResults.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold text-[#A8D8FF]">
            YouTube Results ({searchResults.length}) — Click Play to load inside your TV
          </p>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {searchResults.map((vid) => (
              <div
                key={vid.videoId}
                className="flex gap-2.5 p-2 rounded-xl bg-[#141936] border border-white/10 hover:border-[#FF9FCB]/60 transition"
              >
                <img
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  className="w-24 h-14 rounded-lg object-cover shrink-0 bg-black cursor-pointer"
                  onClick={() => loadYouTubeVideo(vid)}
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <p
                      className="text-xs font-bold line-clamp-2 cursor-pointer hover:text-[#FF9FCB]"
                      onClick={() => loadYouTubeVideo(vid)}
                    >
                      {vid.title}
                    </p>
                    <p className="text-[10px] text-[#9CA7D6] truncate">{vid.channel}</p>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => loadYouTubeVideo(vid)}
                      className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] hover:bg-[#FF589E] text-white text-[10px] font-bold flex items-center gap-1"
                    >
                      <Play className="w-2.5 h-2.5" /> Play in TV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addToQueue(vid);
                        pushToast('📺', `Added "${vid.title}" to queue`);
                      }}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center gap-0.5"
                    >
                      <Plus className="w-2.5 h-2.5" /> Queue
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaveVideo(vid)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        isSaved(vid.videoId)
                          ? 'bg-[#CDBBFF] text-[#1D2345]'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      <Bookmark className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Currently Playing Video Quick Save / Stop */}
      {living.selectedVideo && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                toggleSaveVideo(living.selectedVideo!);
                pushToast(
                  '🔖',
                  isSaved(living.selectedVideo!.videoId)
                    ? 'Removed from Saved Videos'
                    : 'Saved video to your Smart TV!'
                );
              }}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#FF9FCB]" />
              {isSaved(living.selectedVideo.videoId) ? 'Saved ✓' : 'Save Video'}
            </button>
            <button
              type="button"
              onClick={() => clearSelectedVideo()}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
            >
              Stop &amp; Unload Video
            </button>
          </div>
          <span className="text-[11px] text-[#9EA9D8]">
            Close this panel anytime — the video keeps playing on your Living Room wall TV!
          </span>
        </div>
      )}
    </div>
  );
};

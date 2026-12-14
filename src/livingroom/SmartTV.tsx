import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, History, Home, Sparkles, Trash2, Tv, X } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import {
  LIVING_LIGHTING_MODES,
  LivingTvView,
  useLivingRoom,
} from './LivingRoomContext';
import { useMovieNightAction } from './MovieNightMode';
import { TVRemote } from './TVRemote';
import { YouTubePlayer } from './YouTubePlayer';
import { YouTubeSearch } from './YouTubeSearch';

const TV_TABS: { id: LivingTvView; label: string }[] = [
  { id: 'home', label: 'Smart Home' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'saved', label: 'Saved' },
  { id: 'history', label: 'History' },
  { id: 'lighting', label: 'Ambience' },
];

interface SmartTVProps {
  onClose: () => void;
}

/**
 * Full Interactive Living Room Smart TV with Official Single-Instance YouTube IFrame Player API,
 * dedicated YouTubeSearch (URL paste + secure backend search), and fully wired TVRemote.
 */
export const SmartTV: React.FC<SmartTVProps> = ({ onClose }) => {
  const { pushToast } = useApartment();
  const {
    living,
    setTvPowerOn,
    setTvView,
    loadYouTubeVideo,
    toggleSaveVideo,
    clearWatchHistory,
    setLightingMode,
    toggleLedStrip,
    toggleChandelier,
    toggleFloorLamp,
  } = useLivingRoom();
  const { startMovieNight, stopMovieNight } = useMovieNightAction();

  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const [powerAnimKey, setPowerAnimKey] = useState(0);
  const [focusIdx, setFocusIdx] = useState(1);

  const handleRemoteNavigate = (dir: 'up' | 'down' | 'left' | 'right') => {
    if (!living.tvPowerOn) return;
    if (dir === 'left' || dir === 'up') {
      const next = (focusIdx - 1 + TV_TABS.length) % TV_TABS.length;
      setFocusIdx(next);
      setTvView(TV_TABS[next].id);
    } else {
      const next = (focusIdx + 1) % TV_TABS.length;
      setFocusIdx(next);
      setTvView(TV_TABS[next].id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onKeyDown={(e) => {
        // Prevent any keyboard conflict with WASD/Arrow/Space apartment movement while Smart TV is open
        e.stopPropagation();
        if (e.key === 'Escape') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F132A]/75 backdrop-blur-md p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 14 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[93dvh] overflow-y-auto rounded-[28px] bg-gradient-to-br from-[#171C38] via-[#21284E] to-[#1A2040] border-2 border-[#CDBBFF]/45 shadow-[0_24px_90px_rgba(8,10,28,0.85)] p-4 sm:p-5 text-[#FFF8F5]"
      >
        {/* Top Smart TV Bezel Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#FF0033] flex items-center justify-center shadow-md">
              <Tv className="w-4 h-4 text-white" />
            </span>
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[#FFF8F5]">
                SRIYA’S LIVING ROOM SMART TV · YOUTUBE
              </h2>
              <p className="text-[11px] text-[#AEB8E6]">
                Official Embedded YouTube IFrame Player · Plays directly inside the apartment TV
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (living.movieNightActive) stopMovieNight();
                else startMovieNight(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                living.movieNightActive
                  ? 'bg-[#FF6FAD] text-white'
                  : 'bg-[#CDBBFF]/25 hover:bg-[#CDBBFF]/40 text-[#FFE6F2] border border-[#CDBBFF]/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {living.movieNightActive ? 'Movie Night ON 🎬' : 'Movie Night Mode'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Back to Living Room
            </button>
          </div>
        </div>

        {/* Main TV Screen + Pastel Remote Layout */}
        <div className="mt-4 flex flex-col lg:flex-row gap-4 items-start">
          {/* Left / Center Smart TV Screen Area */}
          <div className="flex-1 min-w-0 w-full space-y-3.5">
            <motion.div
              key={powerAnimKey}
              initial={living.tvPowerOn ? { scaleY: 0.08, opacity: 0.35 } : false}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
            >
              <YouTubePlayer
                variant="full"
                onFocusUrlInput={() => {
                  setTvView('youtube');
                  window.setTimeout(() => urlInputRef.current?.focus(), 60);
                }}
              />
            </motion.div>

            {/* Smart TV Navigation Tabs */}
            {living.tvPowerOn && (
              <div className="flex flex-wrap gap-1.5">
                {TV_TABS.map((tab, i) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFocusIdx(i);
                      setTvView(tab.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      living.tvView === tab.id
                        ? 'bg-[#FF9FCB] text-[#1D2345]'
                        : 'bg-white/10 hover:bg-white/20 text-[#DCE3FF]'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'saved' && ` (${living.savedVideos.length})`}
                    {tab.id === 'history' && ` (${living.watchHistory.length})`}
                  </button>
                ))}
              </div>
            )}

            {/* TV App Content Panel */}
            {!living.tvPowerOn ? (
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#FFE6F2]">TV Standby Mode</p>
                  <p className="text-[11px] text-[#AEB8E6] mt-0.5">
                    Press Power on the pastel remote or click below to wake your Smart TV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTvPowerOn(true);
                    setPowerAnimKey((k) => k + 1);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FF6FAD] hover:bg-[#FF589E] text-white text-xs font-bold"
                >
                  ⏻ Power ON Smart TV
                </button>
              </div>
            ) : living.tvView === 'home' ? (
              <div className="p-4 rounded-2xl bg-white/8 border border-white/12 space-y-3">
                <div className="flex items-center gap-2">
                  <Home className="w-4 h-4 text-[#FF9FCB]" />
                  <h3 className="font-pixel text-xs text-[#FFE6F2]">SMART TV HOME</h3>
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTvView('youtube');
                      window.setTimeout(() => urlInputRef.current?.focus(), 60);
                    }}
                    className="p-3.5 rounded-2xl bg-[#FF0033]/20 hover:bg-[#FF0033]/35 border border-[#FF0033]/40 text-left transition"
                  >
                    <div className="text-lg">▶</div>
                    <div className="text-xs font-bold mt-1">YouTube</div>
                    <div className="text-[11px] text-[#D7DDF8]">
                      Paste any YouTube URL or search videos to play inside the TV
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTvView('saved')}
                    className="p-3.5 rounded-2xl bg-[#CDBBFF]/20 hover:bg-[#CDBBFF]/35 border border-[#CDBBFF]/40 text-left transition"
                  >
                    <div className="text-lg">🔖</div>
                    <div className="text-xs font-bold mt-1">
                      Saved Videos ({living.savedVideos.length})
                    </div>
                    <div className="text-[11px] text-[#D7DDF8]">
                      Your bookmarked YouTube videos &amp; queue
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTvView('lighting')}
                    className="p-3.5 rounded-2xl bg-[#A8D8FF]/20 hover:bg-[#A8D8FF]/35 border border-[#A8D8FF]/40 text-left transition"
                  >
                    <div className="text-lg">✨</div>
                    <div className="text-xs font-bold mt-1">Smart Ambience</div>
                    <div className="text-[11px] text-[#D7DDF8]">
                      Movie Mode, LED glow &amp; room lights
                    </div>
                  </button>
                </div>
              </div>
            ) : living.tvView === 'youtube' ? (
              <YouTubeSearch inputRef={urlInputRef} />
            ) : living.tvView === 'saved' ? (
              <div className="p-4 rounded-2xl bg-white/8 border border-white/12 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#FF9FCB]" />
                  <h3 className="font-pixel text-xs text-[#FFE6F2]">YOUR SAVED YOUTUBE VIDEOS</h3>
                </div>
                {living.savedVideos.length === 0 ? (
                  <p className="text-xs text-[#AEB8E6]">
                    You haven’t saved any YouTube videos yet. Play a video on the YouTube tab and click “Save Video”.
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {living.savedVideos.map((vid) => (
                      <div
                        key={vid.videoId}
                        className="flex gap-2.5 p-2 rounded-xl bg-[#141936] border border-white/10"
                      >
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-24 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{vid.title}</p>
                          <p className="text-[10px] text-[#9EA9D8] truncate">{vid.channel}</p>
                          <div className="flex gap-1.5 mt-1.5">
                            <button
                              type="button"
                              onClick={() => loadYouTubeVideo(vid)}
                              className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white text-[10px] font-bold"
                            >
                              ▶ Play in TV
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSaveVideo(vid)}
                              className="px-2 py-1 rounded-lg bg-white/10 text-[10px] font-bold"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : living.tvView === 'history' ? (
              <div className="p-4 rounded-2xl bg-white/8 border border-white/12 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-[#A8D8FF]" />
                    <h3 className="font-pixel text-xs text-[#FFE6F2]">REAL WATCH HISTORY</h3>
                  </div>
                  {living.watchHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={clearWatchHistory}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                    >
                      <Trash2 className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>
                {living.watchHistory.length === 0 ? (
                  <p className="text-xs text-[#AEB8E6]">
                    No watch history yet. Only videos you actually load on this TV appear here.
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {living.watchHistory.map((vid) => (
                      <div
                        key={vid.videoId}
                        className="flex gap-2.5 p-2 rounded-xl bg-[#141936] border border-white/10"
                      >
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-24 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{vid.title}</p>
                          <p className="text-[10px] text-[#9EA9D8] truncate">
                            {vid.channel} · {vid.addedAt}
                          </p>
                          <div className="flex gap-1.5 mt-1.5">
                            <button
                              type="button"
                              onClick={() => loadYouTubeVideo(vid)}
                              className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white text-[10px] font-bold"
                            >
                              ▶ Replay in TV
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white/8 border border-white/12 space-y-3">
                <p className="font-pixel text-xs text-[#FFE6F2]">LIVING ROOM SMART LIGHTING</p>
                <div className="flex flex-wrap gap-2">
                  {LIVING_LIGHTING_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLightingMode(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        living.lightingMode === m.id
                          ? 'bg-[#FF9FCB] text-[#1D2345] border-white'
                          : 'bg-white/10 border-white/15 hover:bg-white/20'
                      }`}
                    >
                      {m.icon} {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={toggleChandelier}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
                  >
                    💎 Chandelier: {living.chandelierOn ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={toggleFloorLamp}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
                  >
                    💡 Floor Lamp: {living.floorLampOn ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={toggleLedStrip}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
                  >
                    🌈 Wall LED Strips: {living.ledStripOn ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Side: Fully Functional Pastel TV Remote */}
          <TVRemote
            onNavigate={handleRemoteNavigate}
            onPowerPulse={(turningOn) => {
              if (turningOn) setPowerAnimKey((k) => k + 1);
              pushToast('📺', turningOn ? 'Smart TV powered ON!' : 'Smart TV powered OFF');
            }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Gamepad2, Lightbulb, Popcorn, Sparkles, Tv, X } from 'lucide-react';
import { CinemaControls } from './CinemaControls';
import { GamingCorner } from './GamingCorner';
import {
  LIGHTING_MODES,
  MOVIE_NIGHT_PRESETS,
  SEATING_ARRANGEMENTS,
  SOFA_COLOR_OPTIONS,
  TheatreModalTab,
  useTheatre,
} from './MovieNightSystem';
import { SnackBar } from './SnackBar';
import { TheatreRemote } from './TheatreRemote';
import { YouTubePlayer } from './YouTubePlayer';
import { YouTubeSearch } from './YouTubeSearch';

interface CinemaScreenProps {
  onClose: () => void;
  onOpenComputer: () => void;
  onOpenMusic: () => void;
  onFeedback?: (msg: string) => void;
}

const TABS: { id: TheatreModalTab; label: string; icon: React.ReactNode }[] = [
  { id: 'youtube', label: 'YouTube', icon: <Film className="w-3.5 h-3.5" /> },
  { id: 'cinema', label: '4K Cinema Screen', icon: <Tv className="w-3.5 h-3.5" /> },
  { id: 'seating-lighting', label: 'Seating & Lights', icon: <Lightbulb className="w-3.5 h-3.5" /> },
  { id: 'snacks', label: 'Snack Bar', icon: <Popcorn className="w-3.5 h-3.5" /> },
  { id: 'gaming', label: 'Gaming Corner', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
  { id: 'movie-night', label: 'Movie Night', icon: <Sparkles className="w-3.5 h-3.5" /> },
];

const CUSHION_SWATCHES = ['#A8D8FF', '#FF9FCB', '#CDBBFF', '#FFF8F5', '#7CE0B8', '#FDE68A'];

/**
 * Unified Luxury Private Cinema & YouTube Entertainment Hub Modal.
 */
export const CinemaScreen: React.FC<CinemaScreenProps> = ({
  onClose,
  onOpenComputer,
  onOpenMusic,
  onFeedback,
}) => {
  const {
    theatre,
    activeTab,
    setActiveTab,
    remoteOpen,
    setRemoteOpen,
    setLightingMode,
    toggleStarCeiling,
    toggleAutoDimOnPlayback,
    setSeatingArrangement,
    setSofaColorId,
    setCushionColor,
    toggleRecline,
    startMovieNightPreset,
    endMovieNightSession,
  } = useTheatre();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') onClose();
      }}
      className="fixed inset-0 z-50 bg-[#0B0E20]/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#141832] via-[#1C2144] to-[#231B45] border-2 border-[#FF9FCB]/60 shadow-[0_24px_80px_rgba(8,10,28,0.85)] overflow-hidden flex flex-col max-h-[93vh] text-white"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#232A54] via-[#312257] to-[#1D2D57] border-b border-white/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl">🎬</span>
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-sm text-[#FFE6F2] truncate">
                NOW SHOWING ♡ · SRIYA&apos;S LUXURY PRIVATE CINEMA
              </h2>
              <p className="text-[11px] text-[#A8D8FF] truncate">
                Official 4K YouTube Theatre · Surround Audio · Smart Lighting · Popcorn Bar · Playable Arcade
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRemoteOpen(!remoteOpen)}
              className={`hidden sm:flex px-3 py-1.5 rounded-xl font-bold text-[11px] items-center gap-1 transition ${
                remoteOpen ? 'bg-[#FF6FAD] text-white' : 'bg-white/10 hover:bg-white/20 text-[#FFE6F2]'
              }`}
            >
              📱 Remote
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="px-4 py-2.5 bg-[#10142A]/90 border-b border-white/10 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow'
                  : 'bg-white/10 text-[#D9EEFF] hover:bg-white/20'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'cinema' && (
            <div className="space-y-3">
              <YouTubePlayer onOpenSearch={() => setActiveTab('youtube')} />
              <CinemaControls onFeedback={onFeedback} />
            </div>
          )}

          {activeTab === 'youtube' && <YouTubeSearch onFeedback={onFeedback} />}

          {activeTab === 'seating-lighting' && (
            <div className="space-y-4 text-xs">
              {/* 5 Cinema Lighting Modes */}
              <div className="p-4 rounded-2xl bg-[#181E3B] border border-[#CDBBFF]/35 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-pixel text-[11px] text-[#FF9FCB]">
                    💡 CINEMA LIGHTING &amp; SMART-HOME ATMOSPHERE
                  </p>
                  <div className="flex items-center gap-3 text-[11px]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={theatre.starCeilingOn}
                        onChange={toggleStarCeiling}
                        className="accent-[#75BDF5]"
                      />
                      Star Ceiling ✨
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={theatre.autoDimOnPlayback}
                        onChange={toggleAutoDimOnPlayback}
                        className="accent-[#FF6FAD]"
                      />
                      Auto-Dim on Play
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {LIGHTING_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setLightingMode(m.id);
                        onFeedback?.(`Cinema lighting switched to ${m.emoji} ${m.label}`);
                      }}
                      className={`p-3 rounded-2xl border-2 text-left transition ${
                        theatre.lightingMode === m.id
                          ? 'bg-[#282458] border-[#FF6FAD] shadow'
                          : 'bg-[#121730] border-white/15 hover:border-[#A8D8FF]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>{m.emoji}</span>
                        <span>{m.label}</span>
                      </div>
                      <p className="text-[10px] text-[#CBD5E1] mt-1 leading-snug">{m.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Seating Arrangements & Upholstery Colors (100% Free) */}
              <div className="p-4 rounded-2xl bg-[#181E3B] border border-[#FF9FCB]/35 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-pixel text-[11px] text-[#A8D8FF]">
                    🛋️ LUXURY SEATING ARRANGEMENTS &amp; COLORS (FREE)
                  </p>
                  <button
                    type="button"
                    onClick={toggleRecline}
                    className={`px-3 py-1 rounded-xl font-bold text-[10px] ${
                      theatre.reclined ? 'bg-[#CDBBFF] text-[#141830]' : 'bg-white/15 text-white'
                    }`}
                  >
                    {theatre.reclined ? '✓ Recliners Extended' : 'Extend Footrests / Recline'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SEATING_ARRANGEMENTS.map((arr) => (
                    <button
                      key={arr.id}
                      type="button"
                      onClick={() => {
                        setSeatingArrangement(arr.id);
                        onFeedback?.(`Switched cinema seating to ${arr.label} 🛋️`);
                      }}
                      className={`p-3 rounded-2xl border-2 text-left transition ${
                        theatre.seatingArrangement === arr.id
                          ? 'bg-[#2D2155] border-[#FF9FCB]'
                          : 'bg-[#121730] border-white/15 hover:border-[#A8D8FF]'
                      }`}
                    >
                      <p className="font-bold text-xs">
                        {arr.emoji} {arr.label}
                      </p>
                      <p className="text-[10px] text-[#CBD5E1] mt-1">{arr.description}</p>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#FFE6F2]">SOFA VELVET COLOR</p>
                    <div className="flex flex-wrap gap-1.5">
                      {SOFA_COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSofaColorId(c.id)}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1.5 border ${
                            theatre.sofaColorId === c.id
                              ? 'border-white bg-white/20'
                              : 'border-white/15 bg-[#121730]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/50"
                            style={{ backgroundColor: c.body }}
                          />
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#FFE6F2]">CUSHION ACCENT COLOR</p>
                    <div className="flex flex-wrap gap-2">
                      {CUSHION_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setCushionColor(hex)}
                          className={`w-7 h-7 rounded-full border-2 transition ${
                            theatre.cushionColor === hex
                              ? 'border-white scale-110'
                              : 'border-white/25'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Select cushion color ${hex}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'snacks' && <SnackBar onFeedback={onFeedback} />}

          {activeTab === 'gaming' && (
            <GamingCorner
              onOpenComputer={onOpenComputer}
              onOpenMusic={onOpenMusic}
              onFeedback={onFeedback}
            />
          )}

          {activeTab === 'movie-night' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2B1F54] to-[#1A2A52] border border-[#FF9FCB]/45 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-pixel text-[11px] text-[#FFE6F2]">
                    ✨ CURATED MOVIE NIGHT EXPERIENCES
                  </p>
                  <p className="text-[10px] text-[#D9EEFF] mt-0.5">
                    One click sets seating, snacks, lighting &amp; audio — then pick any real YouTube video to watch!
                  </p>
                </div>
                {theatre.activeMovieNight && (
                  <button
                    type="button"
                    onClick={() => {
                      endMovieNightSession();
                      onFeedback?.('Ended Movie Night session & restored cozy lights ✨');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-[#FF6FAD]/35 font-bold text-[10px]"
                  >
                    End Current Session
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {MOVIE_NIGHT_PRESETS.map((preset) => {
                  const active = theatre.activeMovieNight === preset.id;
                  return (
                    <div
                      key={preset.id}
                      className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between gap-3 transition ${
                        active
                          ? 'bg-[#2C2156] border-[#FF6FAD]'
                          : 'bg-[#181E3B] border-white/15 hover:border-[#A8D8FF]'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-xs text-white">
                          {preset.emoji} {preset.label}
                        </p>
                        <p className="text-[10px] text-[#CBD5E1] mt-1 leading-relaxed">
                          {preset.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          startMovieNightPreset(preset.id);
                          onFeedback?.(`Started ${preset.emoji} ${preset.label}! Choose a video or game ✨`);
                        }}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-[11px]"
                      >
                        {active ? '✓ Active · Pick Video' : `Start ${preset.label}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Cute Floating Interactive Cinema Remote */}
      <AnimatePresence>
        {remoteOpen && (
          <TheatreRemote
            onExitCinema={onClose}
            onOpenYouTubeBrowse={() => setActiveTab('youtube')}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

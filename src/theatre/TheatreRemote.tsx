import React from 'react';
import { motion } from 'framer-motion';
import {
  FastForward,
  Lightbulb,
  Maximize2,
  Pause,
  Play,
  Power,
  Rewind,
  Tv,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LIGHTING_MODES, useTheatre } from './MovieNightSystem';

interface TheatreRemoteProps {
  onExitCinema: () => void;
  onOpenYouTubeBrowse: () => void;
}

/**
 * Cute pastel handheld Cinema Remote Control synced to the actual YouTube Player,
 * Cinema Lighting, Recliner Chair, and Screen Power.
 */
export const TheatreRemote: React.FC<TheatreRemoteProps> = ({
  onExitCinema,
  onOpenYouTubeBrowse,
}) => {
  const {
    theatre,
    playback,
    setRemoteOpen,
    toggleScreenPower,
    sendPlayerCommand,
    adjustVolume,
    toggleMute,
    cycleLightingMode,
    toggleRecline,
  } = useTheatre();

  const lightingMeta =
    LIGHTING_MODES.find((l) => l.id === theatre.lightingMode) ?? LIGHTING_MODES[0];

  return (
    <motion.div
      initial={{ opacity: 0, x: 24, scale: 0.94 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.94 }}
      className="fixed bottom-5 right-5 z-[60] w-52 rounded-[28px] bg-gradient-to-b from-[#232A4F] via-[#1B2140] to-[#141830] border-2 border-[#FF9FCB] shadow-[0_18px_50px_rgba(10,12,30,0.7)] p-3.5 text-white space-y-3"
    >
      {/* Remote Header & Power */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={toggleScreenPower}
          className={`w-9 h-9 rounded-full flex items-center justify-center shadow transition ${
            theatre.screenPowerOn
              ? 'bg-[#FF6FAD] text-white'
              : 'bg-white/15 text-slate-300'
          }`}
          title="Cinema Power ON/OFF"
        >
          <Power className="w-4 h-4" />
        </button>
        <div className="text-center">
          <p className="font-pixel text-[8px] text-[#FF9FCB]">SRIYA CINEMA</p>
          <p className="text-[9px] text-[#A8D8FF]">REMOTE ♡</p>
        </div>
        <button
          type="button"
          onClick={() => setRemoteOpen(false)}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          title="Hide Remote"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Play / Pause / Seek D-Pad */}
      <div className="p-2 rounded-2xl bg-black/25 border border-white/10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => sendPlayerCommand('seekBy', -10)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
          title="-10s"
        >
          <Rewind className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => sendPlayerCommand('toggle')}
          className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6FAD] to-[#75BDF5] flex items-center justify-center shadow-md"
          title="Play / Pause"
        >
          {playback.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={() => sendPlayerCommand('seekBy', 10)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
          title="+10s"
        >
          <FastForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Volume Rocker & Mute */}
      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
        <button
          type="button"
          onClick={() => adjustVolume(-10)}
          className="py-2 rounded-xl bg-white/10 hover:bg-white/20 flex flex-col items-center gap-0.5"
        >
          <Volume1 className="w-3.5 h-3.5 text-[#A8D8FF]" /> Vol -
        </button>
        <button
          type="button"
          onClick={toggleMute}
          className={`py-2 rounded-xl flex flex-col items-center gap-0.5 ${
            theatre.audio.muted ? 'bg-[#FF6FAD] text-white' : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          <VolumeX className="w-3.5 h-3.5" /> Mute
        </button>
        <button
          type="button"
          onClick={() => adjustVolume(10)}
          className="py-2 rounded-xl bg-white/10 hover:bg-white/20 flex flex-col items-center gap-0.5"
        >
          <Volume2 className="w-3.5 h-3.5 text-[#A8D8FF]" /> Vol +
        </button>
      </div>

      {/* Lights, Screen Mode, Recline & Fullscreen */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold">
        <button
          type="button"
          onClick={cycleLightingMode}
          className="py-2 px-2 rounded-xl bg-[#2D3566] hover:bg-[#3A4480] flex items-center justify-center gap-1"
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#FDE047]" /> {lightingMeta.emoji} Lights
        </button>
        <button
          type="button"
          onClick={() => sendPlayerCommand('fullscreen')}
          className="py-2 px-2 rounded-xl bg-[#2D3566] hover:bg-[#3A4480] flex items-center justify-center gap-1"
        >
          <Maximize2 className="w-3.5 h-3.5 text-[#A8D8FF]" /> Full Screen
        </button>
        <button
          type="button"
          onClick={onOpenYouTubeBrowse}
          className="py-2 px-2 rounded-xl bg-[#2D3566] hover:bg-[#3A4480] flex items-center justify-center gap-1"
        >
          <Tv className="w-3.5 h-3.5 text-[#FF9FCB]" /> YouTube
        </button>
        <button
          type="button"
          onClick={toggleRecline}
          className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 ${
            theatre.reclined ? 'bg-[#CDBBFF] text-[#141830]' : 'bg-[#2D3566] hover:bg-[#3A4480]'
          }`}
        >
          🛋️ {theatre.reclined ? 'Upright' : 'Recline'}
        </button>
      </div>

      {/* Exit Cinema Button */}
      <button
        type="button"
        onClick={onExitCinema}
        className="w-full py-2 rounded-xl bg-white/10 hover:bg-[#FF6FAD]/30 border border-white/15 text-[10px] font-bold text-[#FFE6F2]"
      >
        Exit Cinema Screen
      </button>
    </motion.div>
  );
};

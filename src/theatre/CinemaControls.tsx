import React from 'react';
import {
  FastForward,
  Gamepad2,
  Maximize2,
  Pause,
  Play,
  Power,
  Rewind,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CINEMA_SNACK_CATALOG,
  LIGHTING_MODES,
  useTheatre,
} from './MovieNightSystem';
import { SOUND_MODES, getBrowserAudioCapabilityNote } from './SurroundSoundSystem';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

interface CinemaControlsProps {
  onFeedback?: (msg: string) => void;
}

/**
 * Synchronized 4K Cinema playback bar, Surround Sound panel, and live Snack Tray strip.
 */
export const CinemaControls: React.FC<CinemaControlsProps> = ({ onFeedback }) => {
  const {
    theatre,
    playback,
    sendPlayerCommand,
    toggleScreenPower,
    setVolume,
    toggleMute,
    toggleSpeakers,
    toggleWirelessHeadphones,
    setSoundMode,
    setBassLevel,
    cycleLightingMode,
    toggleAutoDimOnPlayback,
    setRemoteOpen,
    remoteOpen,
    consumeTraySnack,
  } = useTheatre();

  const currentLighting =
    LIGHTING_MODES.find((l) => l.id === theatre.lightingMode) ?? LIGHTING_MODES[0];

  return (
    <div className="space-y-3 text-xs text-white">
      {/* Main Playback & Timeline Bar */}
      <div className="p-3 rounded-2xl bg-[#181E3B]/95 border border-[#CDBBFF]/35 space-y-2.5">
        {/* Interactive Seek Progress Bar */}
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] text-[#A8D8FF] w-10 text-right">
            {formatTime(playback.currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(playback.duration))}
            value={Math.min(Math.floor(playback.currentTime), Math.max(1, Math.floor(playback.duration)))}
            disabled={!theatre.selectedVideo || playback.duration <= 0}
            onChange={(e) => sendPlayerCommand('seek', Number(e.target.value))}
            className="flex-1 accent-[#FF6FAD] cursor-pointer disabled:opacity-40"
          />
          <span className="font-mono text-[10px] text-[#D9EEFF] w-10">
            {playback.duration > 0 ? formatTime(playback.duration) : 'LIVE'}
          </span>
        </div>

        {/* Transport & Quick Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleScreenPower}
              className={`p-2 rounded-xl font-bold transition ${
                theatre.screenPowerOn
                  ? 'bg-[#FF6FAD] text-white'
                  : 'bg-white/10 text-slate-300'
              }`}
              title="Toggle Cinema Power"
            >
              <Power className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!theatre.selectedVideo}
              onClick={() => sendPlayerCommand('seekBy', -10)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40"
              title="Rewind 10s"
            >
              <Rewind className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!theatre.selectedVideo}
              onClick={() => sendPlayerCommand('toggle')}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold flex items-center gap-1 disabled:opacity-40"
            >
              {playback.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{playback.isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              disabled={!theatre.selectedVideo}
              onClick={() => sendPlayerCommand('seekBy', 10)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40"
              title="Forward 10s"
            >
              <FastForward className="w-4 h-4" />
            </button>
          </div>

          {/* Volume + Mute */}
          <div className="flex items-center gap-2 bg-[#0F1329] px-3 py-1.5 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={toggleMute}
              className="text-[#A8D8FF] hover:text-white"
              title={theatre.audio.muted ? 'Unmute' : 'Mute'}
            >
              {theatre.audio.muted || theatre.audio.volume === 0 ? (
                <VolumeX className="w-4 h-4 text-[#FF6FAD]" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={theatre.audio.muted ? 0 : theatre.audio.volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-24 accent-[#75BDF5]"
            />
            <span className="font-mono text-[10px] text-[#D9EEFF] w-7 text-right">
              {theatre.audio.muted ? 0 : theatre.audio.volume}%
            </span>
          </div>

          {/* Lighting, Remote & Fullscreen */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cycleLightingMode}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF9FCB]" /> {currentLighting.emoji} {currentLighting.label}
            </button>
            <button
              type="button"
              onClick={() => setRemoteOpen(!remoteOpen)}
              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 ${
                remoteOpen ? 'bg-[#CDBBFF] text-[#141830]' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" /> Remote
            </button>
            <button
              type="button"
              onClick={() => sendPlayerCommand('fullscreen')}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
              title="Full-Screen Mode"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Surround Sound Receiver & Live Snack Tray Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Surround Sound Receiver Controls */}
        <div className="p-3 rounded-2xl bg-[#181E3B]/90 border border-[#75BDF5]/30 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-pixel text-[10px] text-[#A8D8FF]">🔊 AUDIO RECEIVER &amp; SPEAKERS</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSpeakers}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                  theatre.audio.speakersOn ? 'bg-[#7CE0B8] text-[#141830]' : 'bg-white/10 text-slate-300'
                }`}
              >
                Speakers {theatre.audio.speakersOn ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={toggleWirelessHeadphones}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                  theatre.audio.wirelessHeadphonesOn ? 'bg-[#FF9FCB] text-[#141830]' : 'bg-white/10 text-slate-300'
                }`}
              >
                🎧 {theatre.audio.wirelessHeadphonesOn ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SOUND_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSoundMode(m.id)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition ${
                  theatre.audio.soundMode === m.id
                    ? 'bg-[#75BDF5] text-[#141830]'
                    : 'bg-white/10 text-[#D9EEFF] hover:bg-white/20'
                }`}
              >
                {m.emoji} {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="text-[#D9EEFF]">Subwoofer Bass</span>
            <input
              type="range"
              min={0}
              max={100}
              value={theatre.audio.bassLevel}
              onChange={(e) => setBassLevel(Number(e.target.value))}
              className="flex-1 accent-[#CDBBFF]"
            />
            <span className="font-mono text-[#CDBBFF] w-8 text-right">{theatre.audio.bassLevel}%</span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] pt-1 border-t border-white/10">
            <label className="flex items-center gap-1.5 cursor-pointer text-[#FFE6F2]">
              <input
                type="checkbox"
                checked={theatre.autoDimOnPlayback}
                onChange={toggleAutoDimOnPlayback}
                className="accent-[#FF6FAD]"
              />
              Auto-dim lights when video plays
            </label>
          </div>
          <p className="text-[9px] text-slate-400 leading-snug">{getBrowserAudioCapabilityNote()}</p>
        </div>

        {/* Live Cinema Snack Tray (Eat Popcorn & Sip Drinks During Movie!) */}
        <div className="p-3 rounded-2xl bg-[#181E3B]/90 border border-[#FF9FCB]/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[10px] text-[#FF9FCB]">
              🍿 YOUR MOVIE SNACK TRAY ({theatre.traySnacks.length})
            </span>
            <span className="text-[10px] text-[#D9EEFF]">Click to eat / sip!</span>
          </div>
          {theatre.traySnacks.length === 0 ? (
            <p className="text-[11px] text-slate-300 py-3 text-center">
              Your snack tray is empty — visit the <strong>Snack Bar</strong> tab to grab free butter popcorn, nachos, cookies &amp; cold drinks!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {theatre.traySnacks.map((item) => {
                const def = CINEMA_SNACK_CATALOG.find((c) => c.id === item.snackId);
                if (!def) return null;
                return (
                  <button
                    key={item.snackId}
                    type="button"
                    onClick={() => {
                      const res = consumeTraySnack(item.snackId);
                      onFeedback?.(
                        res.finished
                          ? `Finished ${res.snackName}! Grab a free refill anytime at the Snack Bar ✨`
                          : res.kind === 'drink'
                          ? `Sipping ${res.snackName} 🥤`
                          : `Munching ${res.snackName} while watching 🍿`
                      );
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#FF6FAD]/30 border border-white/15 flex items-center gap-1.5 text-[11px] transition"
                  >
                    <span>{def.emoji}</span>
                    <span className="font-bold">{def.name}</span>
                    <span className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] text-[#FFE6F2]">
                      {item.bitesLeft}/4
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

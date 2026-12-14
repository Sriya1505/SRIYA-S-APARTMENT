import React from 'react';
import { motion } from 'framer-motion';
import { Headphones, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AMBIENT_TRACKS } from '../../data/workspaceData';
import { AmbientTrack, ThemeMode } from '../../types/workspace';
import { ModalShell } from './ModalShell';

interface MusicPlayerModalProps {
  theme: ThemeMode;
  isPlaying: boolean;
  currentTrack: AmbientTrack['id'];
  volume: number;
  onTogglePlay: () => void;
  onSelectTrack: (track: AmbientTrack['id']) => void;
  onChangeVolume: (vol: number) => void;
  onClose: () => void;
}

export const MusicPlayerModal: React.FC<MusicPlayerModalProps> = ({
  theme,
  isPlaying,
  currentTrack,
  volume,
  onTogglePlay,
  onSelectTrack,
  onChangeVolume,
  onClose,
}) => {
  const isNight = theme === 'night';
  const activeTrack =
    AMBIENT_TRACKS.find((t) => t.id === currentTrack) ?? AMBIENT_TRACKS[0];

  return (
    <ModalShell
      title="Lo-Fi Ambient Sound Deck"
      subtitle="Web Audio synthesizer · Plays only on your interaction"
      icon={<Headphones className="w-5 h-5" />}
      theme={theme}
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      {/* Now Playing Visual Card */}
      <div className="rounded-2xl p-5 mb-4 bg-gradient-to-br from-[#FF8FB8]/30 via-[#C8B6FF]/25 to-[#75BDF5]/30 border border-[#FF8FB8]/45">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <span className="font-pixel text-[10px] text-[#FF6FAE] uppercase">
              {isPlaying ? 'Now Playing ♪' : 'Paused'}
            </span>
            <h3 className="font-pixel text-base mt-1">{activeTrack.title}</h3>
            <p className="text-xs opacity-75 mt-0.5">{activeTrack.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF6FAE] to-[#75BDF5] text-white flex items-center justify-center shadow-pixel-pink hover:scale-105 active:scale-95 transition shrink-0"
            aria-label={isPlaying ? 'Pause ambient music' : 'Play ambient music'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>
        </div>

        {/* Animated Pixel Equalizer Bars */}
        <div className="flex items-end justify-between gap-1.5 h-12 px-2">
          {Array.from({ length: 16 }).map((_, idx) => (
            <motion.div
              key={idx}
              animate={
                isPlaying
                  ? {
                      height: [
                        `${18 + ((idx * 17) % 30)}%`,
                        `${50 + ((idx * 29) % 50)}%`,
                        `${22 + ((idx * 13) % 35)}%`,
                      ],
                    }
                  : { height: '16%' }
              }
              transition={{
                duration: 0.7 + (idx % 4) * 0.22,
                repeat: isPlaying ? Infinity : 0,
                ease: 'easeInOut',
              }}
              className="flex-1 rounded-t-md"
              style={{
                background:
                  idx % 2 === 0
                    ? 'linear-gradient(180deg, #FF6FAE, #FFD1E3)'
                    : 'linear-gradient(180deg, #75BDF5, #A8D8FF)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Track Switcher */}
      <div className="space-y-2 mb-5">
        {AMBIENT_TRACKS.map((track) => {
          const selected = track.id === currentTrack;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => onSelectTrack(track.id)}
              className={`w-full text-left rounded-2xl p-3.5 flex items-center justify-between transition ${
                selected
                  ? isNight
                    ? 'bg-[#FF8FB8]/20 border-2 border-[#FF8FB8]'
                    : 'bg-[#FFF0F7] border-2 border-[#FF8FB8]'
                  : isNight
                  ? 'bg-white/5 border border-white/10 hover:bg-white/10'
                  : 'bg-white/80 border border-[#FFD1E3]/70 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: track.color }}
                />
                <div>
                  <div className="font-bold text-sm">{track.title}</div>
                  <div className="text-xs opacity-70">{track.subtitle}</div>
                </div>
              </div>
              <span className="font-pixel text-[10px] opacity-75">{track.bpm}</span>
            </button>
          );
        })}
      </div>

      {/* Volume Control */}
      <div
        className={`rounded-2xl px-4 py-3 flex items-center gap-3 ${
          isNight ? 'bg-white/5' : 'bg-white/85 border border-[#A8D8FF]/70'
        }`}
      >
        <button
          type="button"
          onClick={() => onChangeVolume(volume > 0 ? 0 : 0.35)}
          aria-label="Toggle mute"
          className="text-[#75BDF5]"
        >
          {volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onChangeVolume(Number(e.target.value))}
          aria-label="Ambient audio volume"
          className="flex-1 accent-[#FF6FAE] cursor-pointer"
        />
        <span className="font-mono text-xs w-10 text-right">
          {Math.round(volume * 100)}%
        </span>
      </div>
    </ModalShell>
  );
};

import React from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Maximize2,
  Pause,
  Play,
  Power,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useLivingRoom } from './LivingRoomContext';

interface TVRemoteProps {
  onNavigate?: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onSelect?: () => void;
  onBack?: () => void;
  onPowerPulse?: (turningOn: boolean) => void;
}

/**
 * Fully Connected Interactive Pastel Smart TV Remote Control:
 * Power ON/OFF, YouTube, Home, Back, Play/Pause, Volume +/-, Mute, Fullscreen, D-Pad & OK.
 */
export const TVRemote: React.FC<TVRemoteProps> = ({
  onNavigate,
  onSelect,
  onBack,
  onPowerPulse,
}) => {
  const {
    living,
    playback,
    toggleTvPower,
    setTvView,
    sendPlayerCommand,
    adjustVolume,
    toggleMute,
    clearSelectedVideo,
    setRemoteHeld,
  } = useLivingRoom();
  const { playTransientAnim } = useCharacterState();

  const pressFeedback = () => {
    setRemoteHeld(true);
    playTransientAnim('USING_REMOTE', 700);
  };

  const handlePower = () => {
    const turningOn = !living.tvPowerOn;
    pressFeedback();
    toggleTvPower();
    onPowerPulse?.(turningOn);
  };

  const handleBack = () => {
    pressFeedback();
    if (onBack) {
      onBack();
      return;
    }
    if (living.selectedVideo) clearSelectedVideo();
    else setTvView('home');
  };

  return (
    <div className="w-full sm:w-[196px] shrink-0 rounded-[28px] bg-gradient-to-b from-[#FFF2F8] via-[#F7ECFF] to-[#E9F4FF] border-2 border-[#EBC6DF] shadow-xl p-3.5 text-[#303B60] flex flex-col items-center gap-2.5 select-none">
      {/* IR Emitter & Label */}
      <div className="w-full flex items-center justify-between px-1">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF6FAD] shadow-[0_0_8px_#FF6FAD]" />
        <span className="font-pixel text-[9px] tracking-wider text-[#6A628C]">SRIYA TV</span>
        <span
          className={`w-2 h-2 rounded-full ${
            living.tvPowerOn ? 'bg-[#5FD3A2]' : 'bg-[#B5BCD6]'
          }`}
        />
      </div>

      {/* Power + YouTube Row */}
      <div className="w-full grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handlePower}
          title="Power On / Off"
          className={`py-2 rounded-2xl font-bold text-[11px] flex items-center justify-center gap-1 border shadow-sm transition active:scale-95 ${
            living.tvPowerOn
              ? 'bg-[#FF6FAD] text-white border-[#E55495]'
              : 'bg-white text-[#303B60] border-[#DFC4D8] hover:bg-[#FFE6F2]'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          {living.tvPowerOn ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          onClick={() => {
            pressFeedback();
            setTvView('youtube');
          }}
          title="Open YouTube"
          className="py-2 rounded-2xl bg-[#FF0033] hover:bg-[#E1002D] text-white font-bold text-[10px] flex items-center justify-center gap-1 shadow-sm transition active:scale-95"
        >
          ▶ YouTube
        </button>
      </div>

      {/* Home + Back Row */}
      <div className="w-full grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            pressFeedback();
            setTvView('home');
          }}
          className="py-1.5 rounded-xl bg-white hover:bg-[#FFF0F7] border border-[#E7CEE2] text-[10px] font-bold flex items-center justify-center gap-1 active:scale-95"
        >
          <Home className="w-3 h-3 text-[#FF6FAD]" />
          Home
        </button>
        <button
          type="button"
          onClick={handleBack}
          className="py-1.5 rounded-xl bg-white hover:bg-[#EFF7FF] border border-[#CFE3F8] text-[10px] font-bold flex items-center justify-center gap-1 active:scale-95"
        >
          <ArrowLeft className="w-3 h-3 text-[#5CA9E8]" />
          Back
        </button>
      </div>

      {/* D-Pad Navigation Wheel + OK */}
      <div className="relative w-[126px] h-[126px] rounded-full bg-white/90 border-2 border-[#E5CEF0] shadow-inner flex items-center justify-center">
        <button
          type="button"
          aria-label="Remote Up"
          onClick={() => {
            pressFeedback();
            onNavigate?.('up');
          }}
          className="absolute top-1.5 left-1/2 -translate-x-1/2 p-1.5 rounded-full hover:bg-[#FFE6F2] active:scale-90"
        >
          <ChevronUp className="w-4 h-4 text-[#4A527A]" />
        </button>
        <button
          type="button"
          aria-label="Remote Down"
          onClick={() => {
            pressFeedback();
            onNavigate?.('down');
          }}
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 p-1.5 rounded-full hover:bg-[#FFE6F2] active:scale-90"
        >
          <ChevronDown className="w-4 h-4 text-[#4A527A]" />
        </button>
        <button
          type="button"
          aria-label="Remote Left"
          onClick={() => {
            pressFeedback();
            if (living.selectedVideo && living.tvView === 'youtube') {
              sendPlayerCommand('seekBy', -10);
            } else {
              onNavigate?.('left');
            }
          }}
          className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-[#EBF6FF] active:scale-90"
        >
          <ChevronLeft className="w-4 h-4 text-[#4A527A]" />
        </button>
        <button
          type="button"
          aria-label="Remote Right"
          onClick={() => {
            pressFeedback();
            if (living.selectedVideo && living.tvView === 'youtube') {
              sendPlayerCommand('seekBy', 10);
            } else {
              onNavigate?.('right');
            }
          }}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-[#EBF6FF] active:scale-90"
        >
          <ChevronRight className="w-4 h-4 text-[#4A527A]" />
        </button>
        <button
          type="button"
          onClick={() => {
            pressFeedback();
            if (onSelect) onSelect();
            else if (living.selectedVideo) sendPlayerCommand('toggle');
          }}
          className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF9FCB] to-[#CDBBFF] text-white font-pixel text-[10px] shadow-md hover:brightness-105 active:scale-95"
        >
          OK
        </button>
      </div>

      {/* Play/Pause + Fullscreen Row */}
      <div className="w-full flex gap-1.5">
        <button
          type="button"
          onClick={() => {
            pressFeedback();
            sendPlayerCommand('toggle');
          }}
          disabled={!living.tvPowerOn || !living.selectedVideo}
          className="flex-1 py-2 rounded-2xl bg-[#303B60] hover:bg-[#3F4D7B] disabled:opacity-40 text-white text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95"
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
          onClick={() => {
            pressFeedback();
            sendPlayerCommand('fullscreen');
          }}
          disabled={!living.tvPowerOn || !living.selectedVideo}
          title="Fullscreen TV"
          className="px-2.5 py-2 rounded-2xl bg-white hover:bg-[#F7EFFF] border border-[#DFC4EB] disabled:opacity-40 text-[#303B60] flex items-center justify-center active:scale-95"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Volume Rocker + Mute */}
      <div className="w-full grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            pressFeedback();
            adjustVolume(-10);
          }}
          title="Volume Down"
          className="py-1.5 rounded-xl bg-white hover:bg-[#EBF6FF] border border-[#CFE3F8] flex items-center justify-center active:scale-95"
        >
          <Volume1 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            pressFeedback();
            toggleMute();
          }}
          title={living.muted ? 'Unmute' : 'Mute'}
          className={`py-1.5 rounded-xl border flex items-center justify-center active:scale-95 ${
            living.muted
              ? 'bg-[#FFE6F2] border-[#FF9FCB] text-[#FF6FAD]'
              : 'bg-white hover:bg-[#FFF0F7] border-[#E7CEE2]'
          }`}
        >
          <VolumeX className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            pressFeedback();
            adjustVolume(10);
          }}
          title="Volume Up"
          className="py-1.5 rounded-xl bg-white hover:bg-[#EBF6FF] border border-[#CFE3F8] flex items-center justify-center active:scale-95"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="text-[10px] font-bold text-[#6E779F]">
        Vol: {living.muted ? 'Muted' : `${living.volume}%`}
      </div>
    </div>
  );
};

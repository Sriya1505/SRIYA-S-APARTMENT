import React, { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useApartment } from '../../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../../engine/seatingSystem';
import { RoomShell } from '../engine/RoomShell';
import { useGuestBedroom } from '../../guestroom/GuestBedroomContext';
import {
  GuestBedroomFurniture,
  GuestHospitalityTableSprite,
} from '../../guestroom/GuestBedroomFurniture';
import { GuestBedInteraction } from '../../guestroom/GuestBedInteraction';
import { GuestWardrobe } from '../../guestroom/GuestWardrobe';
import { GuestHospitalityStation } from '../../guestroom/GuestHospitalityStation';
import { GuestHostingSystem } from '../../guestroom/GuestHostingSystem';

export const GuestBedroom: React.FC = () => {
  const {
    state,
    activePanel,
    setActivePanel,
    setTooltip,
    pushToast,
    showHotspots,
    sitOnSeat,
    moveCharacterTo,
  } = useApartment();
  const {
    guestState,
    prepChecklist,
    activeGuestProfile,
    toggleChandelier,
    toggleBedsideLamps,
    toggleFairyLights,
    toggleCurtains,
    toggleTv,
  } = useGuestBedroom();

  const isSriyaSleeping = state.character.pose === 'sleeping';
  const showHospitalityInFront = state.character.y < 760;

  // Optional gentle synthesized Web Audio ambience while inside Guest Bedroom
  useEffect(() => {
    if (guestState.ambienceMode === 'off') return;
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    let ctx: AudioContext | null = null;
    let intervalId: number | null = null;
    try {
      ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.032;
      masterGain.connect(ctx.destination);

      if (guestState.ambienceMode === 'soft-chimes') {
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
        intervalId = window.setInterval(() => {
          if (!ctx || ctx.state === 'closed') return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 1.8);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start();
          osc.stop(ctx.currentTime + 1.9);
        }, 2600);
      } else if (guestState.ambienceMode === 'evening-lullaby') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.value = 220;
        osc2.frequency.value = 329.63;
        const padGain = ctx.createGain();
        padGain.gain.value = 0.32;
        osc1.connect(padGain);
        osc2.connect(padGain);
        padGain.connect(masterGain);
        osc1.start();
        osc2.start();
      } else if (guestState.ambienceMode === 'rain-patio') {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.25;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 540;
        noise.connect(filter);
        filter.connect(masterGain);
        noise.start();
      }
    } catch {
      // Ignore autoplay restrictions cleanly
    }

    return () => {
      if (intervalId !== null) window.clearInterval(intervalId);
      if (ctx) {
        ctx.close().catch(() => {});
      }
    };
  }, [guestState.ambienceMode]);

  const handleOpenVanity = () => {
    const stool = ROOM_SEAT_ANCHORS['guest-bedroom']?.find((s) => s.id === 'guest-vanity-stool');
    if (stool) sitOnSeat(stool);
    setActivePanel('mirror');
  };

  const handleSitReadingChair = () => {
    const chair = ROOM_SEAT_ANCHORS['guest-bedroom']?.find((s) => s.id === 'guest-reading-chair');
    if (chair) {
      sitOnSeat(chair);
      pushToast('📖', 'Seated in the cozy pastel reading chair');
    }
  };

  const handleOpenTv = () => {
    if (!guestState.tvOn) toggleTv();
    setActivePanel('cinema-studio');
  };

  const hospitalitySprite = (
    <GuestHospitalityTableSprite
      onHover={setTooltip}
      onOpenHospitalityModal={() => setActivePanel('guest-hospitality')}
    />
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <RoomShell
        floorPattern="wood"
        ambientDim={!guestState.chandelierOn && !guestState.bedsideLampsOn}
        behindCharacter={
          <>
            <GuestBedroomFurniture
              timeOfDay={state.timeOfDay}
              weather={state.weather}
              showHotspots={showHotspots}
              isSriyaSleeping={isSriyaSleeping}
              onHover={setTooltip}
              onOpenBedModal={() => setActivePanel('guest-bed')}
              onOpenWardrobeModal={() => setActivePanel('guest-wardrobe')}
              onOpenVanity={handleOpenVanity}
              onOpenHospitalityModal={() => setActivePanel('guest-hospitality')}
              onOpenHostingModal={() => setActivePanel('guest-hosting')}
              onOpenTv={handleOpenTv}
              onOpenMusic={() => setActivePanel('music')}
              onOpenBooks={() => setActivePanel('books')}
              onSitReadingChair={handleSitReadingChair}
              onToggleChandelier={() => {
                toggleChandelier();
                pushToast(
                  '💎',
                  guestState.chandelierOn ? 'Crystal chandelier dimmed' : 'Crystal chandelier glowing ✨'
                );
              }}
              onToggleBedsideLamps={() => {
                toggleBedsideLamps();
                pushToast(
                  '💡',
                  guestState.bedsideLampsOn ? 'Bedside lamps OFF' : 'Warm bedside lamps ON 💡'
                );
              }}
              onToggleFairyLights={() => {
                toggleFairyLights();
                pushToast(
                  '✨',
                  guestState.fairyLightsOn ? 'Fairy lights OFF' : 'Fairy lights sparkling ✨'
                );
              }}
              onToggleCurtains={() => {
                toggleCurtains();
                pushToast(
                  '🪟',
                  guestState.curtainsOpen ? 'Boutique curtains drawn' : 'Boutique curtains opened'
                );
              }}
            />
            {!showHospitalityInFront && hospitalitySprite}
          </>
        }
        inFrontOfCharacter={showHospitalityInFront ? hospitalitySprite : undefined}
      />

      {/* Sleek Non-Obstructive Bottom Boutique Suite Control Bar */}
      {activePanel === null && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FFF9FC]/90 backdrop-blur-md border border-[#F3CAE0] shadow-lg text-[#303B60]">
          {isSriyaSleeping && (
            <button
              type="button"
              onClick={() => {
                moveCharacterTo(720, 704, 'idle', 'Woke up refreshed in the Guest Suite ☀️');
                pushToast('☀️', 'Good morning! Stood up naturally from the Guest Bed');
              }}
              className="px-3 py-1 rounded-xl bg-[#A8D8FF] hover:bg-[#8ECBFF] text-xs font-bold"
            >
              ☀️ Wake Up & Stand
            </button>
          )}
          <button
            type="button"
            onClick={() => setActivePanel('guest-hosting')}
            className="px-3 py-1 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD3E7] text-xs font-bold flex items-center gap-1.5"
          >
            <span>🌸 Guest Suite</span>
            <span className="px-1.5 py-0.5 rounded-full bg-white text-[10px]">
              {prepChecklist.completedCount}/{prepChecklist.totalCount}
            </span>
            {activeGuestProfile && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#FF9FCB] text-white text-[10px]">
                Hosting {activeGuestProfile.name}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('guest-bed')}
            className="px-2.5 py-1 rounded-xl bg-[#F4ECFF] hover:bg-[#E7DAFF] text-xs font-bold"
          >
            🛏️ Bed
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('guest-wardrobe')}
            className="px-2.5 py-1 rounded-xl bg-[#EBF6FF] hover:bg-[#D8EEFF] text-xs font-bold"
          >
            🚪 Wardrobe
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('guest-hospitality')}
            className="px-2.5 py-1 rounded-xl bg-[#ECFBF4] hover:bg-[#D9F5E8] text-xs font-bold"
          >
            🫖 Hospitality
          </button>
        </div>
      )}

      {/* Interactive Guest Suite Modals */}
      <AnimatePresence>
        {activePanel === 'guest-bed' && (
          <GuestBedInteraction onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'guest-wardrobe' && (
          <GuestWardrobe onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'guest-hospitality' && (
          <GuestHospitalityStation onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'guest-hosting' && (
          <GuestHostingSystem onClose={() => setActivePanel(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

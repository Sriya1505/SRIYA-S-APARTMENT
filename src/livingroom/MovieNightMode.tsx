import React, { useCallback } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { useLivingRoom } from './LivingRoomContext';

/**
 * Reusable 5-step Movie Night Mode hook:
 * 1. Dims the living room lights & draws curtains.
 * 2. Turns ON the Smart TV.
 * 3. Switches ON the ambient LED lighting strips behind the TV feature wall.
 * 4. Seats Sriya smoothly on the L-shaped sofa holding the TV remote.
 * 5. Opens the real YouTube Smart TV interface.
 */
export function useMovieNightAction() {
  const { sitOnSeat, setActivePanel, pushToast, recordActivity } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { activateMovieNightLighting, exitMovieNightLighting } = useLivingRoom();

  const startMovieNight = useCallback(
    (openTvInterface = true) => {
      // Steps 1-3: Dim lights, turn on TV, switch on ambient LEDs
      activateMovieNightLighting();

      // Step 4: Seat Sriya cleanly on the center sofa cushion holding the remote
      const middleSeat =
        ROOM_SEAT_ANCHORS.living?.find((s) => s.id === 'living-sofa-middle') ??
        ROOM_SEAT_ANCHORS.living?.[0];
      if (middleSeat) {
        sitOnSeat(middleSeat);
      }
      playTransientAnim('USING_REMOTE', 1200);

      // Step 5: Open the real YouTube Smart TV interface
      if (openTvInterface) {
        setActivePanel('living-tv');
      }
      pushToast('🎬', 'Movie Night Mode ON! Lights dimmed, LEDs glowing & YouTube TV ready');
      recordActivity('Started Movie Night Mode in Living Room');
    },
    [activateMovieNightLighting, sitOnSeat, playTransientAnim, setActivePanel, pushToast, recordActivity]
  );

  const stopMovieNight = useCallback(() => {
    exitMovieNightLighting();
    pushToast('☀️', 'Movie Night Mode ended — natural living room lighting restored');
  }, [exitMovieNightLighting, pushToast]);

  return { startMovieNight, stopMovieNight };
}

interface MovieNightButtonProps {
  compact?: boolean;
}

export const MovieNightMode: React.FC<MovieNightButtonProps> = ({ compact = false }) => {
  const { living } = useLivingRoom();
  const { startMovieNight, stopMovieNight } = useMovieNightAction();

  return (
    <button
      type="button"
      onClick={() => (living.movieNightActive ? stopMovieNight() : startMovieNight(true))}
      className={`rounded-xl font-bold transition flex items-center gap-1.5 ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-2 text-xs'
      } ${
        living.movieNightActive
          ? 'bg-[#303B60] text-[#FFE6F2] border border-[#FF9FCB]'
          : 'bg-[#FF9FCB] hover:bg-[#FF85BE] text-white'
      }`}
    >
      <span>🎬</span>
      <span>{living.movieNightActive ? 'Exit Movie Night' : 'Movie Night'}</span>
    </button>
  );
};

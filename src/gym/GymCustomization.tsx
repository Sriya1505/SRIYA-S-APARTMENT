import React from 'react';
import { Sparkles } from 'lucide-react';
import { useCustomization } from '../editor/CustomizationContext';
import { useGym } from './GymInteractionManager';

/**
 * Dedicated Gym Customization helper panel shown inside Edit Mode when
 * decorating the Home Gym (lighting, gym LEDs, flooring & quick gym inventory).
 */
export const GymCustomization: React.FC = () => {
  const { gymLedOn, toggleGymLed } = useGym();
  const { getRoomStyle, setRoomStyle } = useCustomization();
  const style = getRoomStyle('gym');

  return (
    <div className="p-3 rounded-2xl bg-[#FFF0F7] border border-[#FF91BD]/60 space-y-2.5 text-xs">
      <div className="font-pixel text-[10px] text-[#FF6FAD] flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5" />
        HOME GYM STUDIO CONTROLS
      </div>
      <button
        type="button"
        onClick={toggleGymLed}
        className={`w-full py-1.5 rounded-xl font-bold text-[11px] ${
          gymLedOn ? 'bg-[#FF91BD] text-[#303B60]' : 'bg-white border border-[#D9EEFF]'
        }`}
      >
        LED Ceiling Strips: {gymLedOn ? 'ON ✨' : 'OFF'}
      </button>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setRoomStyle('gym', { floor: 'tile' })}
          className={`py-1 rounded-lg text-[10px] font-bold border ${
            style.floor === 'tile' || style.floor === 'default'
              ? 'bg-[#A8D8FF] border-[#65A9E8]'
              : 'bg-white border-[#D9EEFF]'
          }`}
        >
          Pink/Blue Tiles
        </button>
        <button
          type="button"
          onClick={() => setRoomStyle('gym', { floor: 'wood' })}
          className={`py-1 rounded-lg text-[10px] font-bold border ${
            style.floor === 'wood' ? 'bg-[#A8D8FF] border-[#65A9E8]' : 'bg-white border-[#D9EEFF]'
          }`}
        >
          Studio Wood
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { Thermometer, DoorOpen, DoorClosed, Power } from 'lucide-react';
import { useKitchen } from './CookingController';

const OVEN_TEMPS = [150, 180, 200, 220];

export const Oven: React.FC = () => {
  const { appliances, activeRecipe, toggleOvenDoor, setOvenTemp, toggleOvenRunning } = useKitchen();

  return (
    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#CDBBFF] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Thermometer
            className={`w-4 h-4 ${appliances.ovenRunning ? 'text-[#FF6FAD] animate-pulse' : 'text-[#6A739C]'}`}
          />
          <span className="font-pixel text-[11px] text-[#303B60]">PASTEL OVEN</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleOvenDoor}
            className="px-2.5 py-1 rounded-xl bg-[#F7EFFF] text-[#303B60] text-[11px] font-bold flex items-center gap-1 border border-[#CDBBFF]"
          >
            {appliances.ovenDoorOpen ? (
              <>
                <DoorOpen className="w-3.5 h-3.5 text-amber-600" /> Door OPEN
              </>
            ) : (
              <>
                <DoorClosed className="w-3.5 h-3.5 text-emerald-600" /> Door Closed
              </>
            )}
          </button>
          <button
            onClick={toggleOvenRunning}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
              appliances.ovenRunning
                ? 'bg-[#FF6FAD] text-white'
                : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/40'
            }`}
          >
            <Power className="w-3 h-3" /> {appliances.ovenRunning ? 'Baking' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[#54608C] font-semibold">Temperature:</span>
        <div className="flex gap-1.5">
          {OVEN_TEMPS.map((temp) => (
            <button
              key={temp}
              onClick={() => setOvenTemp(temp)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold ${
                appliances.ovenTemp === temp
                  ? 'bg-[#FF6FAD] text-white'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#CDBBFF]/60'
              }`}
            >
              {temp}°C
            </button>
          ))}
        </div>
      </div>

      {activeRecipe?.appliance === 'oven' && activeRecipe.idealOvenTemp && (
        <p className="text-[11px] text-[#54608C]">
          Recommended for {activeRecipe.name}:{' '}
          <span className="font-bold text-[#FF6FAD]">{activeRecipe.idealOvenTemp}°C</span> (keep oven door closed!).
        </p>
      )}
    </div>
  );
};

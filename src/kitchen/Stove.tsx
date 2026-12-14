import React from 'react';
import { Flame, Power } from 'lucide-react';
import { useKitchen } from './CookingController';
import { HeatLevel } from './kitchenData';

export const Stove: React.FC = () => {
  const { appliances, activeRecipe, setStoveHeat, toggleStoveBurner } = useKitchen();

  return (
    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#FF9FCB]/50 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame
            className={`w-4 h-4 ${
              appliances.stoveBurnerOn ? 'text-[#FF6FAD] animate-pulse' : 'text-[#6A739C]'
            }`}
          />
          <span className="font-pixel text-[11px] text-[#303B60]">COOKING STOVE</span>
        </div>
        <button
          onClick={toggleStoveBurner}
          className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
            appliances.stoveBurnerOn
              ? 'bg-[#FF6FAD] text-white'
              : 'bg-[#F7EFFF] text-[#303B60] border border-[#CDBBFF]'
          }`}
        >
          <Power className="w-3 h-3" />
          {appliances.stoveBurnerOn ? 'Burner ON' : 'Burner OFF'}
        </button>
      </div>

      {/* Heat Level Selector */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[#54608C] font-semibold">Heat Level:</span>
        <div className="flex gap-1.5">
          {(['low', 'medium', 'high'] as HeatLevel[]).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setStoveHeat(lvl)}
              className={`px-3 py-1 rounded-xl text-[11px] font-bold uppercase transition-all ${
                appliances.stoveHeat === lvl
                  ? lvl === 'high'
                    ? 'bg-rose-500 text-white'
                    : lvl === 'medium'
                    ? 'bg-[#FF6FAD] text-white'
                    : 'bg-[#75BDF5] text-white'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/35'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {activeRecipe?.appliance === 'stove' && (
        <p className="text-[11px] text-[#54608C]">
          Recommended for {activeRecipe.name}:{' '}
          <span className="font-bold text-[#FF6FAD] uppercase">{activeRecipe.idealHeat}</span> heat.
        </p>
      )}
    </div>
  );
};

import React from 'react';
import { Droplets, Sparkles } from 'lucide-react';
import { useKitchen } from './CookingController';

export const Sink: React.FC<{ onFeedback?: (msg: string) => void }> = ({ onFeedback }) => {
  const {
    appliances,
    dirtyDishesCount,
    activeSession,
    toggleSinkWater,
    performWashStep,
    washDirtyDishes,
  } = useKitchen();

  return (
    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#A8D8FF] space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Droplets
            className={`w-4 h-4 ${
              appliances.sinkWaterOn ? 'text-[#5BA4E6] animate-bounce' : 'text-[#6A739C]'
            }`}
          />
          <span className="font-pixel text-[11px] text-[#303B60]">KITCHEN SINK</span>
        </div>
        <button
          onClick={toggleSinkWater}
          className={`px-3 py-1 rounded-xl text-[11px] font-bold ${
            appliances.sinkWaterOn
              ? 'bg-[#5BA4E6] text-white'
              : 'bg-[#D9EEFF] text-[#303B60]'
          }`}
        >
          {appliances.sinkWaterOn ? 'Water Running 💧' : 'Turn Faucet ON'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {activeSession && !activeSession.washed && (
          <button
            onClick={() => {
              const res = performWashStep();
              onFeedback?.(res.message);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#75BDF5] text-white text-xs font-bold hover:bg-[#5BA4E6]"
          >
            🥬 Wash Produce for Recipe
          </button>
        )}

        <button
          onClick={() => {
            const res = washDirtyDishes();
            onFeedback?.(res.message);
          }}
          disabled={dirtyDishesCount <= 0}
          className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white disabled:opacity-40 text-xs font-bold flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Wash Dirty Dishes ({dirtyDishesCount})
        </button>
      </div>
    </div>
  );
};

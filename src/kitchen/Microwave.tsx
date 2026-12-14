import React from 'react';
import { Timer, Play, Square } from 'lucide-react';
import { useKitchen } from './CookingController';

export const Microwave: React.FC = () => {
  const { appliances, setMicrowaveTimer, toggleMicrowaveRunning } = useKitchen();

  return (
    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#A8D8FF] space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-[#5BA4E6]" />
          <span className="font-pixel text-[11px] text-[#303B60]">MICROWAVE</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-lg bg-[#303B60] text-[#A8D8FF] font-mono text-xs font-bold">
          00:{String(appliances.microwaveTimer).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[8, 15, 30, 45].map((sec) => (
            <button
              key={sec}
              onClick={() => setMicrowaveTimer(sec)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold ${
                appliances.microwaveTimer === sec
                  ? 'bg-[#5BA4E6] text-white'
                  : 'bg-[#F7EFFF] text-[#303B60]'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
        <button
          onClick={toggleMicrowaveRunning}
          className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
            appliances.microwaveRunning
              ? 'bg-rose-500 text-white'
              : 'bg-[#FF6FAD] text-white'
          }`}
        >
          {appliances.microwaveRunning ? (
            <>
              <Square className="w-3 h-3" /> Stop
            </>
          ) : (
            <>
              <Play className="w-3 h-3" /> Start
            </>
          )}
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { Sparkles, Lock, Unlock, Power } from 'lucide-react';
import { useKitchen } from './CookingController';

export const Blender: React.FC = () => {
  const { appliances, toggleBlenderLid, toggleBlenderRunning } = useKitchen();

  return (
    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#FF9FCB]/60 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles
            className={`w-4 h-4 ${
              appliances.blenderRunning ? 'text-[#FF6FAD] animate-spin' : 'text-[#6A739C]'
            }`}
          />
          <span className="font-pixel text-[11px] text-[#303B60]">SMOOTHIE BLENDER</span>
        </div>
        <span className="text-[11px] font-semibold text-[#54608C]">
          {appliances.blenderRunning ? 'Blending smoothie...' : 'Ready'}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={toggleBlenderLid}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
            appliances.blenderLidClosed
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {appliances.blenderLidClosed ? (
            <>
              <Lock className="w-3.5 h-3.5" /> Lid Locked
            </>
          ) : (
            <>
              <Unlock className="w-3.5 h-3.5" /> Lid Open
            </>
          )}
        </button>

        <button
          onClick={toggleBlenderRunning}
          className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
            appliances.blenderRunning
              ? 'bg-rose-500 text-white'
              : 'bg-[#FF6FAD] text-white'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          {appliances.blenderRunning ? 'Stop Blender' : 'Blend'}
        </button>
      </div>
    </div>
  );
};

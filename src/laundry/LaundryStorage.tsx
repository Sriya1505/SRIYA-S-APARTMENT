import React from 'react';
import { DoorOpen } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { useLaundry } from './LaundryWorkflow';

export const LaundryStorage: React.FC = () => {
  const { pushToast } = useApartment();
  const { laundry, toggleLinenCabinet, useOrFoldLinen } = useLaundry();

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-white border-2 border-[#A8D8FF] flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-pixel text-[10px] text-[#3B82F6]">
            PASTEL LINEN &amp; TOWEL STORAGE CABINET ({laundry.linenCabinetOpen ? 'OPEN' : 'CLOSED'})
          </p>
          <p className="text-[10px] text-[#6A739C] mt-0.5">
            Neatly folded bath towels, hand towels, face towels, bedsheets, pillowcases, blankets &amp; comforters
          </p>
        </div>
        <button
          type="button"
          onClick={toggleLinenCabinet}
          className="px-3.5 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#5BA4E6] font-bold text-[10px] flex items-center gap-1"
        >
          <DoorOpen className="w-3.5 h-3.5 text-[#3B82F6]" />
          {laundry.linenCabinetOpen ? 'Close Cabinet' : 'Open Cabinet'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {laundry.linens.map((ln) => (
          <div
            key={ln.id}
            className="p-3 rounded-2xl bg-white border border-[#D9EEFF] flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-xl border border-[#303B60]/20 flex items-center justify-center text-lg shrink-0"
                style={{ backgroundColor: ln.color }}
              >
                {ln.emoji}
              </span>
              <div className="min-w-0">
                <p className="font-bold text-xs text-[#303B60] truncate">
                  {ln.name} (×{ln.count})
                </p>
                <p className="text-[10px] text-[#6A739C]">
                  {ln.folded ? 'Neatly stacked in cupboard ✓' : 'Taken out for room refresh'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                pushToast(
                  ln.emoji,
                  useOrFoldLinen(ln.id, ln.folded ? 'take' : 'fold-return')
                )
              }
              className={`px-2.5 py-1.5 rounded-xl font-pixel text-[8.5px] shrink-0 ${
                ln.folded
                  ? 'bg-[#FFEBF4] text-[#FF6FAD] border border-[#FF9FCB]/60'
                  : 'bg-[#5BA4E6] text-white'
              }`}
            >
              {ln.folded ? 'COLLECT' : 'FOLD BACK'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

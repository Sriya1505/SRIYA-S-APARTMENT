import React from 'react';
import { Shirt, Sparkles } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { useLaundry } from './LaundryWorkflow';

interface FoldingIslandProps {
  onOpenWardrobe: () => void;
}

export const FoldingIsland: React.FC<FoldingIslandProps> = ({ onOpenWardrobe }) => {
  const { pushToast } = useApartment();
  const {
    laundry,
    foldGarment,
    foldAllDryClothes,
    putFoldedAwayToWardrobe,
    setActiveTab,
  } = useLaundry();

  const dryUnfolded = laundry.garments.filter((g) => g.stage === 'dry-unfolded');
  const foldedReady = laundry.garments.filter(
    (g) => g.stage === 'folded' || g.stage === 'ironed'
  );

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#FFF8F5] via-[#FFEBF4] to-[#EBF6FF] border-2 border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-pixel text-[10px] text-[#FF6FAD]">CENTRAL MARBLE FOLDING ISLAND</p>
          <p className="text-[11px] text-[#54608C]">
            Fold warm clean shirts, trousers, towels &amp; bedsheets into pastel stacks, then store them cleanly in Sriya&apos;s Wardrobe!
          </p>
        </div>
        <div className="flex gap-2">
          {dryUnfolded.length > 0 && (
            <button
              type="button"
              onClick={() => pushToast('🧺', foldAllDryClothes())}
              className="px-3.5 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" /> FOLD ALL ({dryUnfolded.length})
            </button>
          )}
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#CDBBFF] font-bold text-[11px] flex items-center gap-1"
          >
            <Shirt className="w-3.5 h-3.5 text-[#FF6FAD]" /> Open Wardrobe
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Clean Dry Clothes Waiting to Fold */}
        <div className="p-4 rounded-2xl bg-white border border-[#A8D8FF] space-y-2.5">
          <p className="font-pixel text-[10px] text-[#3B82F6]">
            READY TO FOLD ({dryUnfolded.length})
          </p>
          {dryUnfolded.length === 0 ? (
            <p className="text-[11px] text-[#6A739C]">
              No unfolded dry clothes on the island right now. Collect warm clothes from the Dryer or Drying Rack!
            </p>
          ) : (
            <div className="space-y-2">
              {dryUnfolded.map((g) => (
                <div
                  key={g.id}
                  className="p-2.5 rounded-xl bg-[#FFF8F5] border border-[#D9EEFF] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-4 h-4 rounded-md border border-[#303B60]/25 shrink-0" style={{ backgroundColor: g.color }} />
                    <span className="font-bold text-xs truncate">{g.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => pushToast('🧺', foldGarment(g.id))}
                    className="px-2.5 py-1 rounded-lg bg-[#5BA4E6] text-white font-pixel text-[8.5px] shrink-0"
                  >
                    FOLD ✨
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Neatly Folded & Ironed Stacks Ready for Wardrobe */}
        <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/60 space-y-2.5">
          <p className="font-pixel text-[10px] text-[#FF6FAD]">
            NEAT PASTEL STACKS ({foldedReady.length})
          </p>
          {foldedReady.length === 0 ? (
            <p className="text-[11px] text-[#6A739C]">
              Fold clothes on the marble countertop to stack them here for Wardrobe storage!
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                {foldedReady.map((g) => (
                  <div
                    key={g.id}
                    className="p-2 rounded-xl bg-[#FFEBF4]/70 border border-[#FF9FCB]/40 flex items-center justify-between text-[11px]"
                  >
                    <span className="font-bold truncate">
                      {g.stage === 'ironed' ? '💨 ' : '🧺 '}
                      {g.name}
                    </span>
                    <span className="text-[9px] font-bold text-[#6A739C] uppercase">
                      {g.stage === 'ironed' ? 'Pressed ✓' : g.needsIroning ? 'Can Iron' : 'Folded ✓'}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('iron')}
                  className="flex-1 py-2 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF] font-bold text-[10px]"
                >
                  Iron / Steam First 💨
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = putFoldedAwayToWardrobe();
                    pushToast('👗', res.message);
                  }}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[9px] shadow-sm"
                >
                  PUT IN WARDROBE ♡
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

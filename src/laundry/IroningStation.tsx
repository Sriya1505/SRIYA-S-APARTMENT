import React from 'react';
import { Flame, ShieldCheck, Wind } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { IronHeatId, LAUNDRY_BASKET_CATEGORIES } from './LaundryInventory';
import { useLaundry } from './LaundryWorkflow';

export const IroningStation: React.FC = () => {
  const { pushToast } = useApartment();
  const { laundry, setIronHeat, ironOrSteamGarment } = useLaundry();

  const pressable = laundry.garments.filter(
    (g) => g.stage === 'dry-unfolded' || g.stage === 'folded'
  );
  const hungFinished = laundry.garments.filter((g) => g.stage === 'ironed');

  return (
    <div className="space-y-4">
      {/* Heat Safety Selector */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#FFEBF4] via-[#FFF8F5] to-[#EBF6FF] border-2 border-[#CDBBFF] flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#FF6FAD]" /> STEAM IRON &amp; GARMENT STEAMER STATION
          </p>
          <p className="text-[10px] text-[#54608C] flex items-center gap-1 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Safe fabric temperature guard prevents scorching delicates &amp; silk!
          </p>
        </div>

        <div className="flex gap-1.5">
          {(
            [
              ['low', '❄️ Low (Silk/Delicate)'],
              ['medium', '🌡️ Med (Cotton/Colors)'],
              ['high', '🔥 High (Towels/Linen)'],
            ] as [IronHeatId, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setIronHeat(id)}
              className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold transition ${
                laundry.ironHeat === id
                  ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                  : 'bg-white border-[#D9EEFF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Garments Ready to Iron or Steam */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2.5">
          <p className="font-pixel text-[10px] text-[#FF6FAD]">
            IRONING BOARD QUEUE ({pressable.length})
          </p>
          {pressable.length === 0 ? (
            <p className="text-[11px] text-[#6A739C]">
              No dry or folded clothes waiting on the ironing board right now.
            </p>
          ) : (
            <div className="space-y-2">
              {pressable.map((g) => {
                const cat = LAUNDRY_BASKET_CATEGORIES.find((c) => c.id === g.category);
                return (
                  <div
                    key={g.id}
                    className="p-2.5 rounded-xl bg-[#FFF8F5] border border-[#FF9FCB]/40 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-xs truncate">{g.name}</p>
                      <p className="text-[9px] text-[#6A739C]">
                        Safe heat: {cat?.safeIronHeat.toUpperCase() ?? 'MEDIUM'}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const res = ironOrSteamGarment(g.id, 'iron');
                          pushToast(res.ok ? '✨' : '⚠️', res.message);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-pixel text-[8px]"
                      >
                        IRON
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = ironOrSteamGarment(g.id, 'steam');
                          pushToast('💨', res.message);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#A8D8FF] text-[#303B60] font-pixel text-[8px] flex items-center gap-0.5"
                      >
                        <Wind className="w-2.5 h-2.5" /> STEAM
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Hanging Finished Garment Rack */}
        <div className="p-4 rounded-2xl bg-white border border-[#A8D8FF] space-y-2.5">
          <p className="font-pixel text-[10px] text-[#3B82F6]">
            HANGING GARMENT RACK ({hungFinished.length} PRESSED)
          </p>
          {hungFinished.length === 0 ? (
            <p className="text-[11px] text-[#6A739C]">
              Pressed and steamed outfits hang crisply on pastel wooden hangers here before going to your Wardrobe!
            </p>
          ) : (
            <div className="space-y-1.5">
              {hungFinished.map((g) => (
                <div
                  key={g.id}
                  className="p-2.5 rounded-xl bg-[#EBF6FF] border border-[#A8D8FF] flex items-center gap-2 text-xs font-bold"
                >
                  <span>🪝</span>
                  <span className="truncate">{g.name}</span>
                  <span className="ml-auto text-[9px] text-emerald-700">Wrinkle-Free ✓</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

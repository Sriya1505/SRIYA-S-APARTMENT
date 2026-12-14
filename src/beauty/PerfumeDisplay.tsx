import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { BeautyProductIcon } from './BeautyProduct';
import { useBeautyStudio } from './BeautyStudioContext';
import { BEAUTY_PRODUCTS } from './MakeupInventory';

export const PerfumeDisplay: React.FC = () => {
  const { pushToast } = useApartment();
  const { beauty, spritzPerfume } = useBeautyStudio();

  const perfumes = useMemo(
    () => BEAUTY_PRODUCTS.filter((p) => p.category === 'perfume'),
    []
  );

  return (
    <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-pixel text-[11px] text-[#FF6FAD] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> LUXURY PERFUME &amp; FRAGRANCE DISPLAY
          </h3>
          <p className="text-[10px] text-[#6A739C] mt-0.5">
            Dior Miss Dior · Chanel Chance · YSL Libre · Carolina Herrera Good Girl · VS &amp; Bath &amp; Body Works
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {perfumes.map((p) => {
          const active = beauty.activePerfumeId === p.id;
          return (
            <div
              key={p.id}
              className={`p-3 rounded-2xl border transition flex flex-col justify-between gap-2 ${
                active
                  ? 'bg-gradient-to-br from-[#FFEBF4] to-[#F7EFFF] border-[#FF6FAD] ring-2 ring-[#FF9FCB]/50'
                  : 'bg-[#FFF8F5] border-[#D9EEFF] hover:border-[#FF9FCB]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <BeautyProductIcon product={p} size={46} />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase text-[#FF6FAD]">{p.brand}</p>
                  <p className="font-bold text-xs text-[#303B60] leading-snug">{p.name}</p>
                  <p className="text-[10px] text-[#54608C] mt-0.5 leading-tight">{p.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[9px] font-semibold text-[#6A739C]">
                  {active ? 'Active Scent 🌸' : `${beauty.usesRemaining[p.id] ?? p.maxUses}/${p.maxUses} spritzes`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const msg = spritzPerfume(p.id);
                    pushToast('🌸', msg);
                  }}
                  className="px-3 py-1 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#CDBBFF] text-white font-pixel text-[8.5px]"
                >
                  SPRITZ ✨
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

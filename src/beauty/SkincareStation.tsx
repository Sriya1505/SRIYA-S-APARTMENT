import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { BeautyProductIcon } from './BeautyProduct';
import { useBeautyStudio } from './BeautyStudioContext';
import {
  BEAUTY_PRODUCTS,
  SKINCARE_ROUTINE_STEPS,
  getBeautyProduct,
} from './MakeupInventory';

export const SkincareStation: React.FC = () => {
  const { pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const {
    beauty,
    heldProductId,
    performSkincareProduct,
    resetSkincareRoutine,
    refillProduct,
  } = useBeautyStudio();

  const skincareProducts = useMemo(
    () => BEAUTY_PRODUCTS.filter((p) => p.category === 'skincare'),
    []
  );
  const [selectedId, setSelectedId] = useState<string>('cetaphil-cleanser');
  const selected = getBeautyProduct(selectedId) ?? skincareProducts[0];

  const completedCount = beauty.completedSkincareSteps.length;
  const pct = Math.round((completedCount / SKINCARE_ROUTINE_STEPS.length) * 100);

  const handleUseSkincare = (productId: string) => {
    const prod = getBeautyProduct(productId);
    if (!prod) return;
    if ((beauty.usesRemaining[productId] ?? prod.maxUses) <= 0) {
      refillProduct(productId);
      pushToast('✨', `Refilled ${prod.name} for free!`);
    }
    const msg = performSkincareProduct(productId);
    pushToast('🫧', msg);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT: 6-Step Guided Routine Tracker + Live Skin Glow Preview */}
      <div className="lg:col-span-4 space-y-3">
        <div className="p-4 rounded-3xl bg-gradient-to-b from-[#F0F9FF] via-[#FFF8F5] to-[#FFEBF4] border-2 border-[#A8D8FF] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[9px] text-[#3B82F6]">6-STEP SKINCARE ROUTINE</span>
            <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-emerald-700 border border-emerald-200">
              {pct}% Glow
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-[#A8D8FF]/60">
            <div
              className="h-full bg-gradient-to-r from-[#75BDF5] via-[#FF9FCB] to-[#6BD490] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center justify-center py-2">
            <div className="relative w-32 h-36 rounded-2xl bg-white/90 border-2 border-[#A8D8FF] flex items-center justify-center overflow-hidden">
              <CharacterSpriteHtml
                appearance={appearance}
                animState={heldProductId ? 'APPLYING_SKINCARE' : 'IDLE'}
                direction="front"
                frame={0}
                blinking={false}
                scale={2.1}
              />
              {completedCount === SKINCARE_ROUTINE_STEPS.length && (
                <span className="absolute bottom-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5" /> Glass Skin ✨
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            {SKINCARE_ROUTINE_STEPS.map((st) => {
              const done = beauty.completedSkincareSteps.includes(st.step);
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => {
                    setSelectedId(st.recommendedId);
                    handleUseSkincare(st.recommendedId);
                  }}
                  className={`w-full px-3 py-1.5 rounded-xl border text-left text-[11px] font-bold flex items-center justify-between transition ${
                    done
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-white border-[#D9EEFF] hover:bg-[#FFEBF4]'
                  }`}
                >
                  <span>
                    {st.step}. {st.emoji} {st.label}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <span className="text-[10px] text-[#3B82F6]">Do Step →</span>
                  )}
                </button>
              );
            })}
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                resetSkincareRoutine();
                pushToast('🫧', 'Reset skincare routine for a fresh session!');
              }}
              className="w-full py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[10px] font-bold flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Start Fresh Routine
            </button>
          )}
        </div>

        {/* Selected Skincare Product Details */}
        {selected && (
          <div className="p-3.5 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2">
            <div className="flex items-start gap-2.5">
              <BeautyProductIcon product={selected} size={46} />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase text-[#3B82F6]">{selected.brand}</p>
                <p className="font-bold text-xs text-[#303B60]">{selected.name}</p>
                <p className="text-[10px] text-[#6A739C]">{selected.storageZone}</p>
              </div>
            </div>
            <p className="text-[11px] text-[#4A5580]">{selected.description}</p>
            <p className="text-[10px] bg-[#F0F9FF] p-2 rounded-xl text-[#303B60]">
              <strong>Usage:</strong> {selected.usageInstructions}
            </p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-[#6A739C] font-semibold">
                {beauty.usesRemaining[selected.id] ?? selected.maxUses}/{selected.maxUses} uses left
              </span>
              <button
                type="button"
                onClick={() => handleUseSkincare(selected.id)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#5BA4E6] to-[#FF6FAD] text-white font-pixel text-[9px]"
              >
                APPLY NOW ✨
              </button>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT: Full Recognizable Skincare Shelf */}
      <div className="lg:col-span-8 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-[11px] text-[#303B60]">
            SKINCARE GLASS SHELF ({skincareProducts.length} PRODUCTS)
          </h3>
          <span className="text-[10px] text-[#6A739C] font-semibold">
            Cetaphil · CeraVe · Neutrogena · Minimalist · Plum · The Ordinary
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {skincareProducts.map((prod) => {
            const isSelected = selected?.id === prod.id;
            const stepDone = prod.skincareStep
              ? beauty.completedSkincareSteps.includes(prod.skincareStep)
              : false;
            return (
              <div
                key={prod.id}
                onClick={() => setSelectedId(prod.id)}
                className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-[#EBF6FF] border-[#5BA4E6] ring-2 ring-[#A8D8FF]/60'
                    : 'bg-white border-[#D9EEFF] hover:border-[#FF9FCB]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <BeautyProductIcon product={prod} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-bold uppercase text-[#3B82F6]">
                        {prod.brand}
                      </span>
                      {prod.skincareStep && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[8px] font-bold ${
                            stepDone
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-[#F7EFFF] text-[#6A739C]'
                          }`}
                        >
                          Step {prod.skincareStep}
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-xs text-[#303B60] truncate">{prod.name}</p>
                    <p className="text-[10px] text-[#6A739C] truncate">{prod.storageZone}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(prod.id);
                    handleUseSkincare(prod.id);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#5BA4E6] hover:bg-[#3B82F6] text-white font-pixel text-[8.5px] shrink-0"
                >
                  USE
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

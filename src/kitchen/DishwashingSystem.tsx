import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, CheckCircle2, PackageCheck } from 'lucide-react';
import { useKitchen } from './CookingController';
import { Sink } from './Sink';

interface DishwashingSystemProps {
  onClose: () => void;
}

export const DishwashingSystem: React.FC<DishwashingSystemProps> = ({ onClose }) => {
  const {
    dirtyDishesCount,
    counterDirty,
    cleanUtensilsStored,
    wipeKitchenCounter,
    storeCleanUtensils,
  } = useKitchen();

  const [notice, setNotice] = useState<string | null>(null);

  const kitchenSpotless = dirtyDishesCount === 0 && !counterDirty && cleanUtensilsStored;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#E6F4FF] to-[#F7EFFF] border-2 border-white shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#A8D8FF]/75 via-[#D9EEFF] to-[#FFE6F2] border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🫧</span>
            <div>
              <h2 className="font-pixel text-sm text-[#303B60]">
                SINK, DISHWASHING & KITCHEN CLEANUP
              </h2>
              <p className="text-xs text-[#54608C]">
                Wash vegetables, scrub dirty plates, wipe counters & store clean utensils!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {notice && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
              {notice}
            </div>
          )}

          {kitchenSpotless && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Your pastel kitchen is 100% sparkling clean!
            </div>
          )}

          <Sink onFeedback={setNotice} />

          {/* Counter Cleanup */}
          <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#FF9FCB]/50 flex items-center justify-between gap-2">
            <div>
              <p className="font-pixel text-[11px] text-[#303B60]">KITCHEN COUNTERTOPS</p>
              <p className="text-xs text-[#54608C]">
                {counterDirty
                  ? 'Flour dust & cooking splashes on counter — wipe it sparkling clean!'
                  : 'Countertops are spotless and shining!'}
              </p>
            </div>
            <button
              onClick={() => {
                const res = wipeKitchenCounter();
                setNotice(res.message);
              }}
              disabled={!counterDirty}
              className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Wipe Counter
            </button>
          </div>

          {/* Store Clean Utensils */}
          <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#CDBBFF] flex items-center justify-between gap-2">
            <div>
              <p className="font-pixel text-[11px] text-[#303B60]">DRYING RACK & CABINETS</p>
              <p className="text-xs text-[#54608C]">
                {cleanUtensilsStored
                  ? 'All clean bowls, plates, knives & pans are neatly stored away.'
                  : 'Clean dishes are ready on the rack — put them back in the cabinets!'}
              </p>
            </div>
            <button
              onClick={() => {
                storeCleanUtensils();
                setNotice('Stored clean dishes & utensils into kitchen cabinets!');
              }}
              disabled={cleanUtensilsStored}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-white disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
            >
              <PackageCheck className="w-3.5 h-3.5" /> Store in Cabinets
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

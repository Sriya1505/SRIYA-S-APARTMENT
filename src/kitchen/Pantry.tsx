import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ChefHat, ShoppingCart, PackageCheck } from 'lucide-react';
import { useKitchen } from './CookingController';
import { IngredientInventory } from './IngredientInventory';

interface PantryProps {
  onClose: () => void;
  onOpenCookingStation: () => void;
  onOpenGroceryStore: () => void;
}

export const Pantry: React.FC<PantryProps> = ({
  onClose,
  onOpenCookingStation,
  onOpenGroceryStore,
}) => {
  const {
    cleanUtensilsStored,
    storeCleanUtensils,
    collectMissingForActiveRecipe,
    activeRecipe,
  } = useKitchen();
  const [feedback, setFeedback] = useState<string | null>(null);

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
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#F7EFFF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/50 via-[#FFE6F2] to-[#CDBBFF]/50 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🥫</span>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                KITCHEN PANTRY, SPICE RACK & CABINETS
              </h2>
              <p className="text-xs text-[#54608C]">
                Grains, flour, rice, spices, oils, sauces & clean kitchen utensils
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/80 hover:bg-white text-[#303B60]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-3 rounded-2xl bg-white/85 border border-[#CDBBFF] flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-[#303B60] flex items-center gap-2">
              <span className="text-lg">🍽️</span>
              <div>
                <p className="font-bold">Kitchen Utensils & Cookware Cabinet</p>
                <p className="text-[11px] text-[#6A739C]">
                  {cleanUtensilsStored
                    ? 'Knives, cutting boards, pans, pots, plates & spatulas are neatly stored!'
                    : 'Freshly washed utensils are drying on the rack — store them away!'}
                </p>
              </div>
            </div>
            {!cleanUtensilsStored && (
              <button
                onClick={() => {
                  storeCleanUtensils();
                  setFeedback('Stored clean dishes & utensils neatly in cabinets!');
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 flex items-center gap-1"
              >
                <PackageCheck className="w-3.5 h-3.5" /> Store Clean Utensils
              </button>
            )}
          </div>

          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-semibold">
              {feedback}
            </div>
          )}

          <IngredientInventory
            storageFilter={['pantry']}
            showAddCustomForm={true}
            onFeedback={setFeedback}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#FF9FCB]/30">
            <button
              onClick={onOpenGroceryStore}
              className="px-3.5 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold hover:bg-[#A8D8FF] flex items-center gap-1.5"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Restock at Grocery Store
            </button>
            <div className="flex items-center gap-2">
              {activeRecipe && (
                <button
                  onClick={() => {
                    const res = collectMissingForActiveRecipe();
                    setFeedback(res.message);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#CDBBFF] text-[#303B60] text-xs font-bold hover:bg-[#bca3ff]"
                >
                  Gather for {activeRecipe.name}
                </button>
              )}
              <button
                onClick={onOpenCookingStation}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-xs font-bold shadow flex items-center gap-1.5"
              >
                <ChefHat className="w-3.5 h-3.5" /> Go to Prep Counter
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

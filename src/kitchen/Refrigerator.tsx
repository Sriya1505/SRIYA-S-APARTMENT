import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShoppingBasket, Snowflake, ChefHat, ShoppingCart } from 'lucide-react';
import { useKitchen } from './CookingController';
import { IngredientInventory } from './IngredientInventory';

interface RefrigeratorProps {
  onClose: () => void;
  onOpenCookingStation: () => void;
  onOpenGroceryStore: () => void;
}

export const Refrigerator: React.FC<RefrigeratorProps> = ({
  onClose,
  onOpenCookingStation,
  onOpenGroceryStore,
}) => {
  const {
    activeRecipe,
    cookingBasket,
    getIngredientById,
    collectMissingForActiveRecipe,
    clearBasket,
    setFridgeDoorOpen,
  } = useKitchen();

  const [tab, setTab] = useState<'fridge' | 'freezer'>('fridge');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setFridgeDoorOpen(true);
    return () => setFridgeDoorOpen(false);
  }, [setFridgeDoorOpen]);

  const basketEntries = Object.entries(cookingBasket).filter(([, q]) => q > 0);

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
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#F7EFFF] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#A8D8FF]/70 via-[#D9EEFF] to-[#FFE6F2] border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🧊</span>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                PASTEL REFRIGERATOR & FREEZER
              </h2>
              <p className="text-xs text-[#54608C]">
                Select fresh ingredients into your Cooking Basket before prepping at the counter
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

        {activeRecipe && (
          <div className="px-5 py-2.5 bg-[#FFF0F7] border-b border-[#FF9FCB]/40 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-[#303B60]">
              <span className="font-bold text-[#FF6FAD]">Active Recipe:</span>{' '}
              <span className="font-semibold">{activeRecipe.name}</span> — Needed:{' '}
              {activeRecipe.ingredients.map((req) => {
                const meta = getIngredientById(req.ingredientId);
                const have = cookingBasket[req.ingredientId] ?? 0;
                return (
                  <span
                    key={req.ingredientId}
                    className={`inline-block mr-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                      have >= req.quantity
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-white text-[#303B60] border border-[#FF9FCB]/50'
                    }`}
                  >
                    {meta?.emoji} {meta?.name} {have}/{req.quantity}
                  </span>
                );
              })}
            </div>
            <button
              onClick={() => {
                const res = collectMissingForActiveRecipe();
                setFeedback(res.message);
              }}
              className="px-3 py-1 rounded-xl bg-[#FF6FAD] text-white text-xs font-bold hover:bg-[#ff569d] shadow-sm"
            >
              Gather Recipe Ingredients
            </button>
          </div>
        )}

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => setTab('fridge')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  tab === 'fridge'
                    ? 'bg-[#303B60] text-white shadow'
                    : 'bg-white text-[#303B60] border border-[#A8D8FF]'
                }`}
              >
                🥬 Main Fridge (Produce, Dairy & Eggs)
              </button>
              <button
                onClick={() => setTab('freezer')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  tab === 'freezer'
                    ? 'bg-[#5BA4E6] text-white shadow'
                    : 'bg-white text-[#303B60] border border-[#A8D8FF]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5" /> Freezer (Chicken & Fish)
              </button>
            </div>
            <button
              onClick={onOpenGroceryStore}
              className="px-3 py-2 rounded-2xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold hover:bg-[#A8D8FF] flex items-center gap-1.5"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Grocery Store
            </button>
          </div>

          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-semibold">
              {feedback}
            </div>
          )}

          <IngredientInventory
            storageFilter={[tab]}
            showAddCustomForm={true}
            onFeedback={setFeedback}
          />

          <div className="p-3.5 rounded-2xl bg-white/90 border-2 border-[#FF9FCB]/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#303B60]">
                <ShoppingBasket className="w-4 h-4 text-[#FF6FAD]" />
                Cooking Basket ({basketEntries.reduce((s, [, q]) => s + q, 0)}):
              </span>
              {basketEntries.length === 0 ? (
                <span className="text-xs text-[#6A739C]">
                  Empty — click + on ingredients above to gather them
                </span>
              ) : (
                basketEntries.map(([id, q]) => {
                  const meta = getIngredientById(id);
                  return (
                    <span
                      key={id}
                      className="px-2 py-0.5 rounded-lg bg-[#FFF0F7] text-[#303B60] text-[11px] font-semibold border border-[#FF9FCB]/40"
                    >
                      {meta?.emoji} {meta?.name} ×{q}
                    </span>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-2">
              {basketEntries.length > 0 && (
                <button
                  onClick={clearBasket}
                  className="px-3 py-1.5 rounded-xl bg-[#F7EFFF] text-[#303B60] text-xs font-semibold hover:bg-[#FFE6F2]"
                >
                  Clear Basket
                </button>
              )}
              <button
                onClick={onOpenCookingStation}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-xs font-bold shadow flex items-center gap-1.5"
              >
                <ChefHat className="w-3.5 h-3.5" /> Take to Prep Counter
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShoppingBasket, Trash2, CheckCircle2, Sparkles, Plus, Minus } from 'lucide-react';
import { useKitchen } from './CookingController';
import { INGREDIENT_CATEGORIES, IngredientCategory } from './kitchenData';

interface GroceryStoreProps {
  onClose: () => void;
}

export const GroceryStore: React.FC<GroceryStoreProps> = ({ onClose }) => {
  const {
    allIngredients,
    inventory,
    groceryList,
    getIngredientById,
    addGroceryToKitchen,
    removeInventoryQuantity,
    addToGroceryList,
    restockAllGroceryList,
    restockStorageSection,
    removeFromGroceryList,
  } = useKitchen();

  const [tab, setTab] = useState<'shop' | 'list'>('shop');
  const [cat, setCat] = useState<IngredientCategory | 'All'>('All');
  const [notice, setNotice] = useState<string | null>(null);
  const [customQtyById, setCustomQtyById] = useState<Record<string, number>>({});

  const filtered =
    cat === 'All' ? allIngredients : allIngredients.filter((i) => i.category === cat);

  const getCustomQty = (id: string) => customQtyById[id] ?? 2;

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
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#E6F4FF] to-[#FFF0F7] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#A8D8FF]/75 via-[#D9EEFF] to-[#FF9FCB]/60 border-b border-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShoppingBasket className="w-6 h-6 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                PASTEL FRESH GROCERY MARKET
              </h2>
              <p className="text-xs text-[#54608C]">
                Free unlimited restocking directly into your Refrigerator, Freezer & Pantry ♡
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-white/90 border border-[#FF9FCB]/50 text-[11px] font-bold text-[#FF6FAD]">
              <Sparkles className="w-3.5 h-3.5" /> UNLIMITED FREE ♡
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Storage Restock Bar */}
        <div className="px-5 py-2 bg-[#FFF8F5]/95 border-b border-[#FF9FCB]/30 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#54608C]">Quick Restock Kitchen:</span>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setNotice(restockStorageSection('fridge').message)}
              className="px-3 py-1 rounded-xl bg-[#D9EEFF] hover:bg-[#A8D8FF] text-[#303B60] text-[11px] font-bold transition-colors"
            >
              🧊 Restock Fridge
            </button>
            <button
              onClick={() => setNotice(restockStorageSection('freezer').message)}
              className="px-3 py-1 rounded-xl bg-[#EDE7FF] hover:bg-[#D9C8FF] text-[#303B60] text-[11px] font-bold transition-colors"
            >
              ❄️ Restock Freezer
            </button>
            <button
              onClick={() => setNotice(restockStorageSection('pantry').message)}
              className="px-3 py-1 rounded-xl bg-[#FFE4F2] hover:bg-[#FFC7E4] text-[#303B60] text-[11px] font-bold transition-colors"
            >
              🧺 Restock Pantry
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 py-2.5 bg-white/75 border-b border-[#A8D8FF]/40 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              onClick={() => setTab('shop')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
                tab === 'shop' ? 'bg-[#303B60] text-white' : 'bg-[#FFF8F5] text-[#303B60]'
              }`}
            >
              🥕 Fresh Market
            </button>
            <button
              onClick={() => setTab('list')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
                tab === 'list' ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFF8F5] text-[#303B60]'
              }`}
            >
              🧺 My Grocery Basket ({groceryList.length})
            </button>
          </div>
          {tab === 'shop' && (
            <div className="flex flex-wrap gap-1">
              {(['All', ...INGREDIENT_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                    cat === c
                      ? 'bg-[#FF6FAD] text-white'
                      : 'bg-white text-[#303B60] border border-[#A8D8FF]/50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {notice && (
          <div className="mx-5 mt-3 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {notice}
          </div>
        )}

        <div className="p-5 overflow-y-auto flex-1">
          {tab === 'list' ? (
            <div className="space-y-3">
              {groceryList.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/85 text-center text-xs text-[#6A739C]">
                  Your Grocery Basket is empty! Add ingredients from Fresh Market or missing recipe ingredients from the Recipe Book.
                </div>
              ) : (
                <>
                  {groceryList.map((item) => {
                    const meta = getIngredientById(item.ingredientId);
                    if (!meta) return null;
                    return (
                      <div
                        key={item.ingredientId}
                        className="p-3 rounded-2xl bg-white/95 border border-[#A8D8FF]/60 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{meta.emoji}</span>
                          <div>
                            <p className="font-bold text-[#303B60]">
                              {meta.name} ×{item.quantity} {meta.unit}
                            </p>
                            <p className="text-[11px] text-[#6A739C]">
                              Delivers free to your {meta.storage}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const res = addGroceryToKitchen(item.ingredientId, item.quantity);
                              setNotice(res.message);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#ff569d] text-white font-bold"
                          >
                            ADD TO MY KITCHEN ♡
                          </button>
                          <button
                            onClick={() => removeFromGroceryList(item.ingredientId)}
                            className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                            title="Remove from basket"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-3 border-t border-[#A8D8FF]/50 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#303B60]">
                      {groceryList.length} item(s) ready for free kitchen delivery
                    </span>
                    <button
                      onClick={() => {
                        const res = restockAllGroceryList();
                        setNotice(res.message);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-xs font-bold shadow"
                    >
                      ADD ALL TO MY KITCHEN ♡
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filtered.map((ing) => {
                const entry = inventory[ing.id];
                const stock = entry && entry.daysLeft > 0 ? entry.quantity : 0;
                const customQty = getCustomQty(ing.id);
                return (
                  <div
                    key={ing.id}
                    className="p-3 rounded-2xl bg-white/95 border border-[#A8D8FF]/60 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-2xl shrink-0">{ing.emoji}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#303B60] truncate">{ing.name}</p>
                          <p className="text-[10px] text-[#6A739C]">
                            In {ing.storage}: <strong className="text-[#303B60]">{stock}</strong> {ing.unit}
                          </p>
                        </div>
                      </div>
                      {stock > 0 && (
                        <button
                          onClick={() => {
                            const res = removeInventoryQuantity(ing.id, 1);
                            setNotice(res.message);
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500"
                          title="Remove 1 from kitchen stock"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Quick +1 / +3 */}
                    <div className="flex gap-1.5 pt-1 border-t border-[#F1E8FA]">
                      <button
                        onClick={() => {
                          const res = addGroceryToKitchen(ing.id, 1);
                          setNotice(res.message);
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] text-[10px] font-bold hover:bg-[#A8D8FF]"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => {
                          const res = addGroceryToKitchen(ing.id, 3);
                          setNotice(res.message);
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-[#FF6FAD] text-white text-[10px] font-bold hover:bg-[#ff569d]"
                      >
                        +3
                      </button>
                      <button
                        onClick={() => {
                          addToGroceryList(ing.id, customQty);
                          setNotice(`Added ${ing.name} ×${customQty} to Grocery Basket.`);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-[#F7EFFF] text-[#303B60] text-[10px] font-bold hover:bg-[#E7D8FF]"
                        title="Add to Grocery Basket"
                      >
                        🧺 Basket
                      </button>
                    </div>

                    {/* Custom quantity row */}
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={customQty}
                        onChange={(e) => {
                          const val = Math.max(1, Math.min(99, Number(e.target.value) || 1));
                          setCustomQtyById((prev) => ({ ...prev, [ing.id]: val }));
                        }}
                        aria-label={`Custom quantity for ${ing.name}`}
                        className="w-14 px-2 py-1 rounded-lg bg-[#FFF8F5] border border-[#FF9FCB]/50 text-center text-[11px] font-bold text-[#303B60]"
                      />
                      <button
                        onClick={() => {
                          const res = addGroceryToKitchen(ing.id, customQty);
                          setNotice(res.message);
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-[10px] font-bold flex items-center justify-center gap-1 shadow-sm"
                      >
                        <Plus className="w-3 h-3" /> ADD TO MY KITCHEN ♡
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

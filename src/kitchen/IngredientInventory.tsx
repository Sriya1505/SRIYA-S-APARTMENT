import React, { useState } from 'react';
import { Plus, Minus, ShoppingCart, Trash2, AlertTriangle } from 'lucide-react';
import { useKitchen } from './CookingController';
import {
  INGREDIENT_CATEGORIES,
  IngredientCategory,
  IngredientItem,
  StorageLocation,
} from './kitchenData';

interface IngredientInventoryProps {
  storageFilter?: StorageLocation[];
  showAddCustomForm?: boolean;
  onFeedback?: (msg: string) => void;
}

export const IngredientInventory: React.FC<IngredientInventoryProps> = ({
  storageFilter,
  showAddCustomForm = true,
  onFeedback,
}) => {
  const {
    allIngredients,
    inventory,
    cookingBasket,
    activeRecipe,
    addToBasket,
    removeFromBasket,
    discardExpiredIngredient,
    addToGroceryList,
    addCustomIngredient,
  } = useKitchen();

  const [selectedCategory, setSelectedCategory] = useState<IngredientCategory | 'All'>('All');
  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCat, setCustomCat] = useState<IngredientCategory>('Vegetables');
  const [customStorage, setCustomStorage] = useState<StorageLocation>(
    storageFilter?.[0] ?? 'fridge'
  );
  const [customUnit, setCustomUnit] = useState('pcs');
  const [customEmoji, setCustomEmoji] = useState('🧁');
  const [customWash, setCustomWash] = useState(true);
  const [customChop, setCustomChop] = useState(true);

  const requiredIds = new Set(activeRecipe?.ingredients.map((r) => r.ingredientId) ?? []);

  const filtered = allIngredients.filter((ing) => {
    if (storageFilter && !storageFilter.includes(ing.storage)) return false;
    if (selectedCategory !== 'All' && ing.category !== selectedCategory) return false;
    return true;
  });

  const handleAdd = (ing: IngredientItem) => {
    const res = addToBasket(ing.id, 1);
    onFeedback?.(res.message);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    addCustomIngredient({
      name: customName,
      category: customCat,
      storage: customStorage,
      unit: customUnit,
      emoji: customEmoji,
      needsWashing: customWash,
      needsChopping: customChop,
    });
    setCustomName('');
    setShowCustom(false);
    onFeedback?.(`Added custom ingredient "${customName}"!`);
  };

  return (
    <div className="space-y-3">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...INGREDIENT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-[#FF6FAD] text-white shadow-sm'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/30 hover:bg-[#FFE6F2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {showAddCustomForm && (
          <button
            onClick={() => setShowCustom((v) => !v)}
            className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-[#A8D8FF]/40 text-[#303B60] border border-[#A8D8FF] hover:bg-[#A8D8FF]/70 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Custom Ingredient
          </button>
        )}
      </div>

      {/* Add Custom Ingredient Form */}
      {showCustom && (
        <form
          onSubmit={handleCreateCustom}
          className="p-3 rounded-2xl bg-[#F7EFFF] border border-[#CDBBFF] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs"
        >
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Ingredient name..."
            className="col-span-2 px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60] outline-none"
            required
          />
          <select
            value={customCat}
            onChange={(e) => setCustomCat(e.target.value as IngredientCategory)}
            className="px-2 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
          >
            {INGREDIENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={customStorage}
            onChange={(e) => setCustomStorage(e.target.value as StorageLocation)}
            className="px-2 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
          >
            <option value="fridge">Fridge</option>
            <option value="freezer">Freezer</option>
            <option value="pantry">Pantry</option>
          </select>
          <input
            type="text"
            value={customUnit}
            onChange={(e) => setCustomUnit(e.target.value)}
            placeholder="Unit (pcs/cup)"
            className="px-2 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
          />
          <input
            type="text"
            value={customEmoji}
            onChange={(e) => setCustomEmoji(e.target.value)}
            placeholder="Emoji"
            className="px-2 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
          />
          <label className="flex items-center gap-1.5 text-[11px] text-[#303B60]">
            <input
              type="checkbox"
              checked={customWash}
              onChange={(e) => setCustomWash(e.target.checked)}
            />
            Washable
          </label>
          <label className="flex items-center gap-1.5 text-[11px] text-[#303B60]">
            <input
              type="checkbox"
              checked={customChop}
              onChange={(e) => setCustomChop(e.target.checked)}
            />
            Choppable
          </label>
          <button
            type="submit"
            className="col-span-2 sm:col-span-4 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-semibold hover:bg-[#ff569d]"
          >
            Save Custom Ingredient (+4 Stock)
          </button>
        </form>
      )}

      {/* Ingredient Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
        {filtered.map((ing) => {
          const entry = inventory[ing.id];
          const qty = entry?.quantity ?? 0;
          const daysLeft = entry?.daysLeft ?? ing.shelfLifeDays;
          const isExpired = qty > 0 && daysLeft <= 0;
          const isExpiring = qty > 0 && daysLeft > 0 && daysLeft <= 2;
          const inBasket = cookingBasket[ing.id] ?? 0;
          const isNeeded = requiredIds.has(ing.id);

          return (
            <div
              key={ing.id}
              className={`p-2.5 rounded-2xl border transition-all flex flex-col justify-between gap-2 ${
                isNeeded
                  ? 'bg-[#FFF0F7] border-[#FF6FAD] ring-2 ring-[#FF9FCB]/40'
                  : isExpired
                  ? 'bg-[#FFF5F5] border-red-300'
                  : 'bg-white/90 border-[#A8D8FF]/50 hover:border-[#FF9FCB]'
              }`}
            >
              <div className="flex items-start justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xl leading-none">{ing.emoji}</span>
                  <div>
                    <p className="text-xs font-bold text-[#303B60] leading-tight">{ing.name}</p>
                    <p className="text-[10px] text-[#6A739C]">{ing.category}</p>
                  </div>
                </div>
                {isNeeded && (
                  <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-[#FF6FAD] text-white">
                    NEEDED
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-[10px]">
                <span className={`font-semibold ${qty === 0 ? 'text-rose-500' : 'text-[#303B60]'}`}>
                  Stock: {qty} {ing.unit}
                </span>
                {isExpired ? (
                  <span className="text-rose-600 font-bold flex items-center gap-0.5">
                    <AlertTriangle className="w-3 h-3" /> Expired
                  </span>
                ) : isExpiring ? (
                  <span className="text-amber-600 font-semibold">{daysLeft}d left</span>
                ) : (
                  <span className="text-emerald-600">{daysLeft}d fresh</span>
                )}
              </div>

              {/* Action Row */}
              <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#F1E8FA]">
                {isExpired ? (
                  <button
                    onClick={() => discardExpiredIngredient(ing.id)}
                    className="w-full py-1 rounded-xl bg-rose-100 text-rose-700 text-[10px] font-bold hover:bg-rose-200 flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Discard
                  </button>
                ) : qty === 0 ? (
                  <button
                    onClick={() => {
                      addToGroceryList(ing.id, 3);
                      onFeedback?.(`Added ${ing.name} to Grocery List!`);
                    }}
                    className="w-full py-1 rounded-xl bg-[#D9EEFF] text-[#303B60] text-[10px] font-bold hover:bg-[#A8D8FF] flex items-center justify-center gap-1"
                  >
                    <ShoppingCart className="w-3 h-3" /> + Grocery List
                  </button>
                ) : (
                  <>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => removeFromBasket(ing.id, 1)}
                        disabled={inBasket <= 0}
                        className="w-6 h-6 rounded-lg bg-[#F7EFFF] text-[#303B60] disabled:opacity-35 hover:bg-[#FFE6F2] flex items-center justify-center"
                        title="Remove from cooking basket"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[11px] font-bold text-[#303B60] min-w-[18px] text-center">
                        {inBasket}
                      </span>
                      <button
                        onClick={() => handleAdd(ing)}
                        disabled={inBasket >= qty}
                        className="w-6 h-6 rounded-lg bg-[#FF9FCB] text-white disabled:opacity-35 hover:bg-[#FF6FAD] flex items-center justify-center"
                        title="Add to cooking basket"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        addToGroceryList(ing.id, 2);
                        onFeedback?.(`Added ${ing.name} to Grocery List!`);
                      }}
                      className="p-1 rounded-lg bg-[#D9EEFF]/70 text-[#303B60] hover:bg-[#A8D8FF]"
                      title="Add to Grocery List"
                    >
                      <ShoppingCart className="w-3 h-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

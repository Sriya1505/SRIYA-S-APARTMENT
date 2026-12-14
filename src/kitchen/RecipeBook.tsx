import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ChefHat, ShoppingCart, Plus, CheckCircle2, AlertCircle, BookOpen } from 'lucide-react';
import { useKitchen } from './CookingController';
import { FoodRenderer } from './FoodRenderer';
import {
  ApplianceType,
  DishShape,
  HeatLevel,
  KitchenRecipe,
  RECIPE_CATEGORIES,
  RecipeCategory,
} from './kitchenData';

interface RecipeBookProps {
  onClose: () => void;
  onStartCooking: () => void;
  onOpenGroceryStore: () => void;
}

export const RecipeBook: React.FC<RecipeBookProps> = ({
  onClose,
  onStartCooking,
  onOpenGroceryStore,
}) => {
  const {
    allRecipes,
    allIngredients,
    cookingHistory,
    getIngredientById,
    checkRecipeAvailability,
    startRecipeSession,
    addMissingRecipeToGroceryList,
    addCustomRecipe,
  } = useKitchen();

  const [category, setCategory] = useState<RecipeCategory | 'All' | 'History'>('All');
  const [selectedRecipe, setSelectedRecipe] = useState<KitchenRecipe>(allRecipes[0]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Custom recipe form state
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState<RecipeCategory>('Breakfast');
  const [customDesc, setCustomDesc] = useState('');
  const [customAppliance, setCustomAppliance] = useState<ApplianceType>('stove');
  const [customHeat, setCustomHeat] = useState<HeatLevel>('medium');
  const [customCookSec, setCustomCookSec] = useState(10);
  const [customServings, setCustomServings] = useState(2);
  const [customShape, setCustomShape] = useState<DishShape>('bowl');
  const [customIngIds, setCustomIngIds] = useState<string[]>(['tomatoes', 'onions', 'salt']);

  const filteredRecipes =
    category === 'All'
      ? allRecipes
      : category === 'History'
      ? []
      : allRecipes.filter((r) => r.category === category);

  const availability = checkRecipeAvailability(selectedRecipe);

  const handleToggleCustomIng = (id: string) => {
    setCustomIngIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 6)
    );
  };

  const handleCreateRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || customIngIds.length === 0) return;
    const created = addCustomRecipe({
      name: customName,
      category: customCategory,
      description: customDesc,
      ingredients: customIngIds.map((id) => ({ ingredientId: id, quantity: 1 })),
      appliance: customAppliance,
      idealHeat: customHeat,
      idealOvenTemp: customAppliance === 'oven' ? 180 : undefined,
      cookTimeSec: customCookSec,
      servings: customServings,
      dishShape: customShape,
      foodColor: '#FF9FCB',
      accentColor: '#A8D8FF',
    });
    setSelectedRecipe(created);
    setShowCreateForm(false);
    setCustomName('');
    setCustomDesc('');
    setNotice(`Created custom recipe "${created.name}"!`);
  };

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
        className="w-full max-w-5xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/65 via-[#CDBBFF]/55 to-[#A8D8FF]/65 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">
                INTERACTIVE RECIPE BOOK ({allRecipes.length} RECIPES)
              </h2>
              <p className="text-xs text-[#303B60]/80">
                Choose a dish to cook step-by-step — gather real ingredients, prep, cook & serve!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateForm((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-white/90 text-[#303B60] text-xs font-bold hover:bg-white flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-[#FF6FAD]" /> Custom Recipe
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/80 hover:bg-white text-[#303B60]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-5 py-2.5 bg-white/75 border-b border-[#FF9FCB]/30 flex flex-wrap gap-1.5">
          {(['All', ...RECIPE_CATEGORIES, 'History'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setShowCreateForm(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                category === cat && !showCreateForm
                  ? 'bg-[#FF6FAD] text-white shadow-sm'
                  : 'bg-[#FFF8F5] text-[#303B60] border border-[#FF9FCB]/35 hover:bg-[#FFE6F2]'
              }`}
            >
              {cat === 'History' ? `History (${cookingHistory.length})` : cat}
            </button>
          ))}
        </div>

        {notice && (
          <div className="mx-5 mt-3 px-3.5 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-semibold">
            {notice}
          </div>
        )}

        {/* Main Content */}
        <div className="p-5 overflow-y-auto flex-1">
          {showCreateForm ? (
            <form onSubmit={handleCreateRecipe} className="space-y-4 max-w-2xl mx-auto">
              <h3 className="font-pixel text-sm text-[#303B60]">CREATE CUSTOM RECIPE</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-[#303B60] mb-1">Recipe Name</label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Matcha Strawberry Crepe"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#303B60] mb-1">Category</label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as RecipeCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                  >
                    {RECIPE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#303B60] mb-1">Description</label>
                  <input
                    type="text"
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                    placeholder="Describe your homemade dish..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#303B60] mb-1">Appliance</label>
                  <select
                    value={customAppliance}
                    onChange={(e) => setCustomAppliance(e.target.value as ApplianceType)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                  >
                    <option value="stove">Stove</option>
                    <option value="oven">Oven</option>
                    <option value="microwave">Microwave</option>
                    <option value="blender">Blender</option>
                    <option value="rice-cooker">Rice Cooker</option>
                    <option value="toaster">Toaster</option>
                    <option value="counter">Counter Assembly</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#303B60] mb-1">Ideal Heat</label>
                  <select
                    value={customHeat}
                    onChange={(e) => setCustomHeat(e.target.value as HeatLevel)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#303B60] mb-1">
                    Cook Duration (sec)
                  </label>
                  <input
                    type="number"
                    min={6}
                    max={25}
                    value={customCookSec}
                    onChange={(e) => setCustomCookSec(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#303B60] mb-1">
                    Dish Plate Visual & Servings
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={customShape}
                      onChange={(e) => setCustomShape(e.target.value as DishShape)}
                      className="flex-1 px-2 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                    >
                      <option value="bowl">Bowl</option>
                      <option value="pancakes">Pancakes</option>
                      <option value="pasta">Pasta</option>
                      <option value="rice">Rice</option>
                      <option value="curry">Curry</option>
                      <option value="sandwich">Sandwich</option>
                      <option value="smoothie">Smoothie</option>
                      <option value="cake">Cake</option>
                      <option value="cookies">Cookies</option>
                      <option value="salad">Salad</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={customServings}
                      onChange={(e) => setCustomServings(Number(e.target.value))}
                      className="w-16 px-2 py-2 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#303B60] mb-1.5">
                  Pick 1–6 Ingredients ({customIngIds.length} selected):
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-2xl bg-white border border-[#FF9FCB]/40">
                  {allIngredients.map((ing) => {
                    const active = customIngIds.includes(ing.id);
                    return (
                      <button
                        type="button"
                        key={ing.id}
                        onClick={() => handleToggleCustomIng(ing.id)}
                        className={`px-2 py-1 rounded-xl text-[11px] font-semibold transition-all ${
                          active
                            ? 'bg-[#FF6FAD] text-white'
                            : 'bg-[#FFF8F5] text-[#303B60] border border-[#A8D8FF]/40'
                        }`}
                      >
                        {ing.emoji} {ing.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-2xl bg-[#FF6FAD] text-white text-xs font-bold hover:bg-[#ff569d] shadow"
                >
                  Save Recipe to Book
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 rounded-2xl bg-white text-[#303B60] text-xs font-semibold border border-[#CDBBFF]"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : category === 'History' ? (
            <div className="space-y-2.5">
              {cookingHistory.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white/80 border border-[#CDBBFF]">
                  <p className="text-2xl mb-2">🍳</p>
                  <p className="font-pixel text-xs text-[#303B60]">NO DISHES COOKED YET</p>
                  <p className="text-xs text-[#6A739C] mt-1">
                    Pick any recipe from the book, gather ingredients, prep, cook & plate to record your culinary history!
                  </p>
                </div>
              ) : (
                cookingHistory.map((h) => (
                  <div
                    key={h.id}
                    className="p-3 rounded-2xl bg-white/90 border border-[#FF9FCB]/40 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#303B60]">{h.recipeName}</p>
                      <p className="text-[11px] text-[#6A739C]">
                        {h.category} · Cooked at {h.cookedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                          h.quality === 'perfect'
                            ? 'bg-emerald-100 text-emerald-700'
                            : h.quality === 'burnt'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {h.quality}
                      </span>
                      <span className="font-bold text-[#FF6FAD]">Homemade ♡</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Left Recipe List */}
              <div className="md:col-span-5 space-y-2 max-h-[430px] overflow-y-auto pr-1">
                {filteredRecipes.map((rec) => {
                  const avail = checkRecipeAvailability(rec);
                  const isSel = selectedRecipe.id === rec.id;
                  return (
                    <button
                      key={rec.id}
                      onClick={() => setSelectedRecipe(rec)}
                      className={`w-full text-left p-2.5 rounded-2xl border transition-all flex items-center gap-3 ${
                        isSel
                          ? 'bg-[#FFF0F7] border-[#FF6FAD] ring-2 ring-[#FF9FCB]/40 shadow-sm'
                          : 'bg-white/90 border-[#A8D8FF]/45 hover:border-[#FF9FCB]'
                      }`}
                    >
                      <FoodRenderer
                        stage="plated"
                        dishShape={rec.dishShape}
                        foodColor={rec.foodColor}
                        accentColor={rec.accentColor}
                        size={46}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-[#303B60] truncate">{rec.name}</p>
                          {avail.canCook ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] text-[#6A739C]">
                          {rec.category} · {rec.appliance.toUpperCase()} · {rec.servings} srv
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Recipe Details */}
              <div className="md:col-span-7 p-4 rounded-3xl bg-white/95 border-2 border-[#FF9FCB]/45 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-2xl bg-[#FFF8F5] border border-[#FF9FCB]/40">
                      <FoodRenderer
                        stage="plated"
                        dishShape={selectedRecipe.dishShape}
                        foodColor={selectedRecipe.foodColor}
                        accentColor={selectedRecipe.accentColor}
                        size={74}
                      />
                    </div>
                    <div>
                      <span className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] text-[#303B60] text-[10px] font-bold">
                        {selectedRecipe.category}
                      </span>
                      <h3 className="font-pixel text-sm sm:text-base text-[#303B60] mt-1">
                        {selectedRecipe.name}
                      </h3>
                      <p className="text-xs text-[#54608C] mt-0.5">{selectedRecipe.description}</p>
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-[#FFF8F5]">
                      <p className="text-[#6A739C] text-[10px]">Prep</p>
                      <p className="font-bold text-[#303B60]">{selectedRecipe.prepTimeMin}m</p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FFF8F5]">
                      <p className="text-[#6A739C] text-[10px]">Cook Timer</p>
                      <p className="font-bold text-[#303B60]">{selectedRecipe.cookTimeSec}s</p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FFF8F5]">
                      <p className="text-[#6A739C] text-[10px]">Appliance</p>
                      <p className="font-bold text-[#303B60] uppercase">
                        {selectedRecipe.appliance}
                      </p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FFF8F5]">
                      <p className="text-[#6A739C] text-[10px]">Ideal Heat</p>
                      <p className="font-bold text-[#FF6FAD] uppercase">
                        {selectedRecipe.idealOvenTemp
                          ? `${selectedRecipe.idealOvenTemp}°C`
                          : selectedRecipe.idealHeat}
                      </p>
                    </div>
                  </div>

                  {/* Ingredients Check */}
                  <div>
                    <p className="text-xs font-bold text-[#303B60] mb-1.5">
                      Required Ingredients:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRecipe.ingredients.map((req) => {
                        const meta = getIngredientById(req.ingredientId);
                        const missingItem = availability.missing.find(
                          (m) => m.ingredientId === req.ingredientId
                        );
                        return (
                          <span
                            key={req.ingredientId}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                              missingItem
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {meta?.emoji} {meta?.name} ×{req.quantity}
                            {missingItem ? ' (Need stock)' : ' ✓'}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step-by-step instructions preview */}
                  <div className="p-3 rounded-2xl bg-[#F7EFFF]/80 text-xs text-[#303B60] space-y-1">
                    <p className="font-bold text-[11px] uppercase text-[#54608C]">
                      Cooking Workflow
                    </p>
                    <p>1. Collect ingredients from Refrigerator / Pantry into basket.</p>
                    <p>2. {selectedRecipe.prepSteps[0]}</p>
                    <p>3. {selectedRecipe.cookSteps[0]}</p>
                    <p>4. Plate & serve ({selectedRecipe.servings} servings · enjoy fresh at the table ♡).</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#FF9FCB]/30">
                  {!availability.canCook ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          addMissingRecipeToGroceryList(selectedRecipe);
                          setNotice('Missing ingredients added to Grocery List!');
                        }}
                        className="px-3.5 py-2 rounded-2xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold hover:bg-[#A8D8FF] flex items-center gap-1.5"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> + Missing to Grocery List
                      </button>
                      <button
                        onClick={onOpenGroceryStore}
                        className="px-3.5 py-2 rounded-2xl bg-[#303B60] text-white text-xs font-bold hover:bg-[#43507E]"
                      >
                        Open Store
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> All ingredients in stock!
                    </span>
                  )}

                  <button
                    onClick={() => {
                      startRecipeSession(selectedRecipe.id);
                      onStartCooking();
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-xs font-bold shadow hover:brightness-105 flex items-center gap-1.5"
                  >
                    <ChefHat className="w-4 h-4" /> Start Step-by-Step Cooking
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

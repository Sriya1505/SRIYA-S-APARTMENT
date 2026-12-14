import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Shirt,
  ShoppingBasket,
  ShoppingCart,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { APRON_OPTIONS } from '../character/characterTypes';
import { Blender } from './Blender';
import { useKitchen } from './CookingController';
import { WorkflowActionKey, buildRecipeWorkflow } from './CookingWorkflow';
import { FoodRenderer } from './FoodRenderer';
import { Microwave } from './Microwave';
import { Oven } from './Oven';
import { Sink } from './Sink';
import { Stove } from './Stove';

interface CookingStationProps {
  onClose: () => void;
  onOpenRecipeBook: () => void;
  onOpenFridge: () => void;
  onOpenPantry: () => void;
  onOpenDining: () => void;
  onOpenGroceryStore?: () => void;
  onOpenApronModal?: () => void;
}

export const CookingStation: React.FC<CookingStationProps> = ({
  onClose,
  onOpenRecipeBook,
  onOpenFridge,
  onOpenPantry,
  onOpenDining,
  onOpenGroceryStore,
  onOpenApronModal,
}) => {
  const { appearance } = useCharacterState();
  const {
    activeSession,
    activeRecipe,
    currentFoodStage,
    inventory,
    cookingBasket,
    appliances,
    getIngredientById,
    checkRecipeAvailability,
    recipeNeedsWashing,
    recipeNeedsChopping,
    collectMissingForActiveRecipe,
    addMissingRecipeToGroceryList,
    placeBasketOnCounter,
    performWashStep,
    performChopStep,
    performCrackEggsStep,
    performWhiskEggsStep,
    performMixStep,
    prepareCookwareStep,
    setupApplianceForRecipe,
    performAddButterStep,
    performPourMixtureStep,
    startCookingAppliance,
    performAddCheeseStep,
    performFoldOmeletteStep,
    turnOffActiveAppliance,
    pauseCooking,
    resumeCooking,
    plateAndServeDish,
    discardBurntDish,
    cancelCookingSession,
    toggleRiceCooker,
    toggleToaster,
  } = useKitchen();

  const [feedback, setFeedback] = useState<string | null>(null);

  const availability = useMemo(
    () => (activeRecipe ? checkRecipeAvailability(activeRecipe) : null),
    [activeRecipe, checkRecipeAvailability]
  );

  const workflow = useMemo(() => {
    if (!activeRecipe) return [];
    return buildRecipeWorkflow(
      activeRecipe,
      recipeNeedsWashing(activeRecipe),
      recipeNeedsChopping(activeRecipe)
    );
  }, [activeRecipe, recipeNeedsWashing, recipeNeedsChopping]);

  const allCollectedInBasket = useMemo(() => {
    if (!activeRecipe) return false;
    if (activeSession?.placedOnCounter) return true;
    return activeRecipe.ingredients.every(
      (req) => (cookingBasket[req.ingredientId] ?? 0) >= req.quantity
    );
  }, [activeRecipe, activeSession?.placedOnCounter, cookingBasket]);

  const isApplianceConfigured = useMemo(() => {
    if (!activeRecipe) return false;
    if (activeRecipe.appliance === 'stove') {
      return appliances.stoveBurnerOn && appliances.stoveHeat === activeRecipe.idealHeat;
    }
    if (activeRecipe.appliance === 'oven') {
      return !appliances.ovenDoorOpen;
    }
    if (activeRecipe.appliance === 'blender') {
      return appliances.blenderLidClosed;
    }
    return true;
  }, [activeRecipe, appliances]);

  const isStepDone = (key: WorkflowActionKey): boolean => {
    if (!activeSession || !activeRecipe) return false;
    switch (key) {
      case 'collect':
        return allCollectedInBasket;
      case 'counter':
        return activeSession.placedOnCounter;
      case 'wash':
        return activeSession.washed;
      case 'chop':
        return activeSession.chopped;
      case 'crack-eggs':
        return Boolean(activeSession.crackedEggs);
      case 'whisk-eggs':
        return Boolean(activeSession.whiskedEggs);
      case 'mix':
        return activeSession.mixed;
      case 'prepare-cookware':
        return Boolean(activeSession.cookwarePrepared);
      case 'power-heat':
        return (
          Boolean(activeSession.cookwarePrepared) &&
          (isApplianceConfigured || activeSession.cookProgress > 0 || activeSession.isCookingRunning)
        );
      case 'add-butter':
        return Boolean(activeSession.butterAdded);
      case 'pour-mixture':
        return Boolean(activeSession.mixturePoured);
      case 'cook-timer':
        return activeSession.cookProgress >= 100;
      case 'add-cheese':
        return Boolean(activeSession.cheeseAdded);
      case 'fold-omelette':
        return Boolean(activeSession.omeletteFolded);
      case 'turn-off':
        return Boolean(activeSession.applianceTurnedOff) || !appliances.stoveBurnerOn;
      case 'plate':
        return false;
    }
  };

  // Compute accurate separate Preparation Progress & Cooking Progress percentages
  const prepSteps = workflow.filter((w) => w.phase === 'prep');
  const prepDoneCount = prepSteps.filter((w) => isStepDone(w.key)).length;
  const prepPercent =
    prepSteps.length > 0 ? Math.round((prepDoneCount / prepSteps.length) * 100) : 0;

  const cookSteps = workflow.filter((w) => w.phase === 'cook');
  const cookProgressDisplay = activeSession ? Math.round(activeSession.cookProgress) : 0;

  const handleStepAction = (key: WorkflowActionKey) => {
    if (!activeRecipe || !activeSession) return;
    let res: { ok: boolean; message: string } = { ok: true, message: '' };
    switch (key) {
      case 'collect':
        res = collectMissingForActiveRecipe();
        break;
      case 'counter':
        res = placeBasketOnCounter();
        break;
      case 'wash':
        res = performWashStep();
        break;
      case 'chop':
        res = performChopStep();
        break;
      case 'crack-eggs':
        res = performCrackEggsStep();
        break;
      case 'whisk-eggs':
        res = performWhiskEggsStep();
        break;
      case 'mix':
        res = performMixStep();
        break;
      case 'prepare-cookware':
        res = prepareCookwareStep();
        break;
      case 'power-heat':
        res = setupApplianceForRecipe();
        break;
      case 'add-butter':
        res = performAddButterStep();
        break;
      case 'pour-mixture':
        res = performPourMixtureStep();
        break;
      case 'cook-timer':
        res = startCookingAppliance();
        break;
      case 'add-cheese':
        res = performAddCheeseStep();
        break;
      case 'fold-omelette':
        res = performFoldOmeletteStep();
        break;
      case 'turn-off':
        res = turnOffActiveAppliance();
        break;
      case 'plate':
        res = plateAndServeDish();
        if (res.ok) onOpenDining();
        break;
    }
    if (res.message) setFeedback(res.message);
  };

  // Determine the single next actionable step index so prerequisites are crystal-clear!
  const firstIncompleteIndex = workflow.findIndex((w) => !isStepDone(w.key));
  const currentApronLabel =
    APRON_OPTIONS.find((a) => a.id === (appearance.apron ?? 'none'))?.label ?? 'No Apron';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-t-3xl sm:rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/70 via-[#FFE6F2] to-[#A8D8FF]/70 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <ChefHat className="w-6 h-6 text-[#303B60] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-pixel text-xs sm:text-base text-[#303B60] truncate">
                INTERACTIVE COOKING STATION
              </h2>
              <p className="text-[11px] sm:text-xs text-[#54608C] truncate">
                Real ingredient stock, step-by-step prep, appliance heat controls, timer &amp; plating
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenApronModal && (
              <button
                type="button"
                onClick={onOpenApronModal}
                className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-[#303B60] text-[11px] font-bold flex items-center gap-1 border border-[#FF9FCB]/60"
                title="Put on or switch Sriya's layered cooking apron"
              >
                <Shirt className="w-3.5 h-3.5 text-[#FF6FAD]" />
                <span className="hidden sm:inline">
                  {(appearance.apron ?? 'none') === 'none' ? 'Wear Apron' : currentApronLabel}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {!activeSession || !activeRecipe ? (
            <div className="p-6 sm:p-8 rounded-3xl bg-white/90 border-2 border-[#FF9FCB]/40 text-center space-y-4">
              <div className="flex justify-center">
                <FoodRenderer stage="raw" size={76} />
              </div>
              <div>
                <h3 className="font-pixel text-sm text-[#303B60]">READY TO COOK, SRIYA?</h3>
                <p className="text-xs text-[#54608C] mt-1 max-w-md mx-auto">
                  Choose from 36+ real recipes (Indian Breakfast, Lunch &amp; Dinner, Snacks &amp;
                  Desserts — including Veggie Cheese Omelette!), gather ingredients from your Fridge
                  &amp; Pantry, and cook step by step!
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={onOpenRecipeBook}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white text-xs font-bold shadow flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" /> Choose a Recipe
                </button>
                <button
                  type="button"
                  onClick={onOpenFridge}
                  className="px-4 py-2.5 rounded-2xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold hover:bg-[#A8D8FF]"
                >
                  🧊 Open Refrigerator
                </button>
                <button
                  type="button"
                  onClick={onOpenPantry}
                  className="px-4 py-2.5 rounded-2xl bg-[#F7EFFF] text-[#303B60] text-xs font-bold border border-[#CDBBFF]"
                >
                  🥫 Open Pantry
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Top Recipe Summary, Ingredients Stock + Separate Prep & Cooking Progress */}
              <div className="p-4 rounded-3xl bg-white/95 border-2 border-[#FF9FCB]/50 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-3 flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-[#FFF8F5] to-[#F7EFFF] border border-[#FF9FCB]/40">
                  <FoodRenderer
                    stage={currentFoodStage}
                    dishShape={activeRecipe.dishShape}
                    foodColor={activeRecipe.foodColor}
                    accentColor={activeRecipe.accentColor}
                    size={84}
                  />
                  <span className="mt-1 px-2.5 py-0.5 rounded-lg bg-[#303B60] text-white font-pixel text-[9px] uppercase">
                    STAGE: {currentFoodStage}
                  </span>
                </div>

                <div className="md:col-span-9 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase text-[#FF6FAD]">
                        <span>{activeRecipe.category}</span>
                        <span>·</span>
                        <span>{activeRecipe.appliance}</span>
                        <span>·</span>
                        <span className="text-[#5BA4E6] flex items-center gap-0.5">
                          <Clock className="w-3 h-3" /> Prep {activeRecipe.prepTimeMin}m · Cook{' '}
                          {activeRecipe.cookTimeSec}s
                        </span>
                      </div>
                      <h3 className="font-pixel text-sm sm:text-base text-[#303B60] mt-0.5">
                        {activeRecipe.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onOpenRecipeBook}
                        className="px-2.5 py-1.5 rounded-xl bg-[#F7EFFF] text-[#303B60] text-[11px] font-bold border border-[#CDBBFF]"
                      >
                        Change Recipe
                      </button>
                      <button
                        type="button"
                        onClick={cancelCookingSession}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-[11px] font-bold hover:bg-rose-100 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </div>
                  </div>

                  {/* Accurate Required Ingredients Status (Stock vs Basket!) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeRecipe.ingredients.map((req) => {
                      const meta = getIngredientById(req.ingredientId);
                      const entry = inventory[req.ingredientId];
                      const inStock = entry && entry.daysLeft > 0 ? entry.quantity : 0;
                      const inBasket = cookingBasket[req.ingredientId] ?? 0;
                      const collected = activeSession.placedOnCounter || inBasket >= req.quantity;
                      const stockedOk = inStock >= req.quantity;

                      return (
                        <span
                          key={req.ingredientId}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                            collected
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : stockedOk
                              ? 'bg-[#EBF6FF] text-[#303B60] border-[#A8D8FF]'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {meta?.emoji} {req.quantity} {meta?.name}{' '}
                          {collected
                            ? '✓'
                            : stockedOk
                            ? `(In ${meta?.storage}: ${inStock})`
                            : `(Need restock: ${inStock}/${req.quantity})`}
                        </span>
                      );
                    })}

                    {availability && !availability.canCook && onOpenGroceryStore && (
                      <button
                        type="button"
                        onClick={() => {
                          addMissingRecipeToGroceryList(activeRecipe);
                          onOpenGroceryStore();
                        }}
                        className="px-2.5 py-0.5 rounded-lg bg-[#FF6FAD] text-white text-[10px] font-bold flex items-center gap-1 shadow-sm"
                      >
                        <ShoppingCart className="w-3 h-3" /> Restock Missing
                      </button>
                    )}
                  </div>

                  {/* Separate Prep Progress & Cooking Progress Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="font-bold text-[#303B60]">
                          Preparation Progress ({prepDoneCount}/{prepSteps.length} steps)
                        </span>
                        <span className="font-bold text-[#5BA4E6]">{prepPercent}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#E6F4FF] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#75BDF5] to-[#A8D8FF] transition-all duration-300"
                          style={{ width: `${prepPercent}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="font-bold text-[#303B60]">
                          Cooking Timer ({activeSession.cookElapsedSec}s / {activeRecipe.cookTimeSec}s)
                        </span>
                        <span className="font-bold text-[#FF6FAD]">{cookProgressDisplay}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#FFE6F2] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            activeSession.phase === 'burnt'
                              ? 'bg-slate-700'
                              : activeSession.overcookSec >= 4
                              ? 'bg-rose-500 animate-pulse'
                              : 'bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB]'
                          }`}
                          style={{ width: `${Math.min(100, cookProgressDisplay)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Live Warnings / Action Feedback */}
                  {activeSession.mistakeWarning && (
                    <div
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                        activeSession.phase === 'burnt' || activeSession.overcookSec >= 4
                          ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{activeSession.mistakeWarning}</span>
                    </div>
                  )}
                  {feedback && !activeSession.mistakeWarning && (
                    <div className="px-3 py-2 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-semibold">
                      {feedback}
                    </div>
                  )}
                </div>
              </div>

              {/* Two-Column Interactive Prep Steps + Appliance & Cooking Steps */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* LEFT 6 COLS: PREPARATION STEPS */}
                <div className="lg:col-span-6 p-4 rounded-3xl bg-white/95 border-2 border-[#A8D8FF]/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
                      <ShoppingBasket className="w-4 h-4 text-[#5BA4E6]" />
                      PREPARATION STEPS
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={onOpenFridge}
                        className="px-2 py-1 rounded-lg bg-[#D9EEFF] text-[#303B60] text-[10px] font-bold"
                      >
                        🧊 Fridge
                      </button>
                      <button
                        type="button"
                        onClick={onOpenPantry}
                        className="px-2 py-1 rounded-lg bg-[#F7EFFF] text-[#303B60] text-[10px] font-bold"
                      >
                        🥫 Pantry
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {prepSteps.map((step) => {
                      const globalIdx = workflow.findIndex((w) => w.key === step.key);
                      const done = isStepDone(step.key);
                      const isNext = globalIdx === firstIncompleteIndex;
                      const locked = !done && !isNext;

                      return (
                        <div
                          key={step.key}
                          className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 transition ${
                            done
                              ? 'bg-emerald-50/75 border-emerald-200'
                              : isNext
                              ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-sm'
                              : 'bg-[#F8FAFC] border-slate-200/80 opacity-65'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#303B60] flex items-center gap-1.5">
                              {done ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : (
                                <span>{step.emoji}</span>
                              )}
                              <span className="truncate">{step.title}</span>
                            </div>
                            {locked && (
                              <p className="text-[10px] text-[#6A739C] mt-0.5">
                                {step.requiredActionHint}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={done || locked}
                            onClick={() => handleStepAction(step.key)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition ${
                              done
                                ? 'bg-emerald-100 text-emerald-700'
                                : isNext
                                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white shadow-sm hover:brightness-105'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {done ? 'Done ✓' : step.buttonLabel}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT 6 COLS: LIVE APPLIANCE + COOKING & PLATING STEPS */}
                <div className="lg:col-span-6 space-y-3">
                  {/* Matched Live Appliance Controller */}
                  {activeRecipe.appliance === 'stove' && <Stove />}
                  {activeRecipe.appliance === 'oven' && <Oven />}
                  {activeRecipe.appliance === 'microwave' && <Microwave />}
                  {activeRecipe.appliance === 'blender' && <Blender />}
                  {activeRecipe.appliance === 'rice-cooker' && (
                    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#A8D8FF] flex items-center justify-between gap-2">
                      <div>
                        <p className="font-pixel text-[11px] text-[#303B60]">🍚 PASTEL RICE COOKER</p>
                        <p className="text-[11px] text-[#54608C]">
                          {appliances.riceCookerRunning
                            ? `Steaming (${cookProgressDisplay}%) — gentle aromatic steam!`
                            : cookProgressDisplay >= 100
                            ? 'Rice is fluffy & ready on Keep Warm!'
                            : 'Add washed rice & water, then start cooking'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleRiceCooker}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                          appliances.riceCookerRunning
                            ? 'bg-[#FF6FAD] text-white'
                            : 'bg-[#D9EEFF] text-[#303B60]'
                        }`}
                      >
                        {appliances.riceCookerRunning ? 'Cooking ON' : 'Standby'}
                      </button>
                    </div>
                  )}
                  {activeRecipe.appliance === 'toaster' && (
                    <div className="p-3.5 rounded-2xl bg-white/95 border-2 border-[#FF9FCB]/60 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-pixel text-[11px] text-[#303B60]">🍞 PASTEL TOASTER</p>
                        <p className="text-[11px] text-[#54608C]">
                          {appliances.toasterDown ? 'Toasting crisp golden...' : 'Bread loaded'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleToaster}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                          appliances.toasterDown
                            ? 'bg-[#FF6FAD] text-white'
                            : 'bg-[#FFE6F2] text-[#303B60]'
                        }`}
                      >
                        {appliances.toasterDown ? 'Toasting ON' : 'Push Lever'}
                      </button>
                    </div>
                  )}
                  {activeRecipe.appliance === 'counter' && <Sink onFeedback={setFeedback} />}

                  {/* Cooking & Finishing Steps Checklist */}
                  <div className="p-4 rounded-3xl bg-white/95 border-2 border-[#FF9FCB]/70 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-[#FF6FAD]" />
                        COOKING &amp; PLATING STEPS
                      </span>

                      {activeSession.isCookingRunning && activeSession.phase === 'cook' && (
                        <button
                          type="button"
                          onClick={activeSession.isPaused ? resumeCooking : pauseCooking}
                          className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-1"
                        >
                          {activeSession.isPaused ? (
                            <>
                              <Play className="w-3 h-3" /> Resume
                            </>
                          ) : (
                            <>
                              <Pause className="w-3 h-3" /> Pause
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {activeSession.phase === 'burnt' ? (
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 space-y-2 text-center">
                        <p className="text-xs font-bold text-rose-800">
                          Oh no! The dish burned from overcooking. Discard &amp; scrub the pan to try
                          again!
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            discardBurntDish();
                            setFeedback('Burnt food discarded. Ready to try cooking again!');
                          }}
                          className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Discard Burnt Dish
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-[34vh] overflow-y-auto pr-0.5">
                        {cookSteps.map((step) => {
                          const globalIdx = workflow.findIndex((w) => w.key === step.key);
                          const done = isStepDone(step.key);
                          const isNext = globalIdx === firstIncompleteIndex;
                          const isRunningTimer =
                            step.key === 'cook-timer' &&
                            activeSession.isCookingRunning &&
                            activeSession.cookProgress < 100;
                          const locked = !done && !isNext;

                          return (
                            <div
                              key={step.key}
                              className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 transition ${
                                done
                                  ? 'bg-emerald-50/75 border-emerald-200'
                                  : isRunningTimer
                                  ? 'bg-[#FFEBF4] border-[#FF6FAD]'
                                  : isNext
                                  ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-sm'
                                  : 'bg-[#F8FAFC] border-slate-200/80 opacity-65'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#303B60] flex items-center gap-1.5">
                                  {done ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  ) : (
                                    <span>{step.emoji}</span>
                                  )}
                                  <span className="truncate">{step.title}</span>
                                </div>
                                {locked && (
                                  <p className="text-[10px] text-[#6A739C] mt-0.5">
                                    {step.requiredActionHint}
                                  </p>
                                )}
                              </div>

                              <button
                                type="button"
                                disabled={done || locked || isRunningTimer}
                                onClick={() => handleStepAction(step.key)}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 flex items-center gap-1 transition ${
                                  done
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : isRunningTimer
                                    ? 'bg-[#FF9FCB] text-white animate-pulse'
                                    : step.key === 'plate' && isNext
                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow animate-bounce'
                                    : isNext
                                    ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm hover:brightness-105'
                                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                {step.key === 'plate' && isNext && <Utensils className="w-3 h-3" />}
                                {done
                                  ? 'Done ✓'
                                  : isRunningTimer
                                  ? `${cookProgressDisplay}%...`
                                  : step.buttonLabel}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

/**
 * Floating live Cooking HUD pill shown while exploring the Kitchen/Apartment during an active recipe!
 */
export const CookingHUD: React.FC<{ onOpenStation: () => void }> = ({ onOpenStation }) => {
  const {
    activeSession,
    activeRecipe,
    currentFoodStage,
    pauseCooking,
    resumeCooking,
    plateAndServeDish,
    discardBurntDish,
  } = useKitchen();

  if (!activeSession || !activeRecipe) return null;

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-2xl glass-pastel border-2 border-white shadow-xl flex items-center gap-3 max-w-[95vw]">
      <FoodRenderer
        stage={currentFoodStage}
        dishShape={activeRecipe.dishShape}
        foodColor={activeRecipe.foodColor}
        accentColor={activeRecipe.accentColor}
        size={38}
      />
      <div className="min-w-0">
        <p className="text-xs font-bold text-[#303B60] truncate">
          🍳 {activeRecipe.name}{' '}
          <span className="text-[#FF6FAD] uppercase text-[10px]">({activeSession.phase})</span>
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <div className="w-28 h-2 rounded-full bg-[#FFE6F2] overflow-hidden">
            <div
              className={`h-full transition-all ${
                activeSession.phase === 'burnt'
                  ? 'bg-slate-700'
                  : activeSession.overcookSec >= 4
                  ? 'bg-rose-500 animate-pulse'
                  : 'bg-[#FF6FAD]'
              }`}
              style={{ width: `${Math.min(100, activeSession.cookProgress)}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-[#303B60]">
            {Math.round(activeSession.cookProgress)}%
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {activeSession.isCookingRunning && activeSession.phase === 'cook' && (
          <button
            type="button"
            onClick={activeSession.isPaused ? resumeCooking : pauseCooking}
            className="px-2.5 py-1 rounded-xl bg-white text-[#303B60] text-[11px] font-bold border border-[#CDBBFF]"
          >
            {activeSession.isPaused ? 'Resume' : 'Pause'}
          </button>
        )}
        {activeSession.phase === 'ready' && activeRecipe.id !== 'omelette' && (
          <button
            type="button"
            onClick={() => plateAndServeDish()}
            className="px-3 py-1 rounded-xl bg-emerald-500 text-white text-[11px] font-bold animate-pulse"
          >
            Serve!
          </button>
        )}
        {activeSession.phase === 'burnt' && (
          <button
            type="button"
            onClick={discardBurntDish}
            className="px-2.5 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-bold"
          >
            Discard
          </button>
        )}
        <button
          type="button"
          onClick={onOpenStation}
          className="px-3 py-1 rounded-xl bg-[#FF6FAD] text-white text-[11px] font-bold"
        >
          Open Station
        </button>
      </div>
    </div>
  );
};

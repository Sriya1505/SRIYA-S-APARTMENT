import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import {
  ApplianceType,
  BASE_INGREDIENTS,
  BASE_RECIPES,
  DishShape,
  FoodVisualStage,
  HeatLevel,
  IngredientCategory,
  IngredientItem,
  InventoryEntry,
  KitchenRecipe,
  RecipeCategory,
  RecipeIngredientReq,
  StorageLocation,
  createStarterInventory,
} from './kitchenData';

import {
  KitchenStorageItem,
  KitchenStorageZoneId,
  createStarterKitchenStorage,
} from './KitchenStorageData';

const KITCHEN_STORAGE_KEY = 'my-dream-apartment-kitchen-v1';

export type CookingPhase = 'collect' | 'wash' | 'prep' | 'cook' | 'ready' | 'burnt';

export type StepStoolActionPhase =
  | 'idle'
  | 'walking-to-stool'
  | 'picking-up'
  | 'carrying-stool'
  | 'placing-stool'
  | 'climbing-up'
  | 'standing-on-stool'
  | 'reaching-cupboard'
  | 'climbing-down'
  | 'returning-stool';

export const STEP_STOOL_HOME_POS = { x: 304, y: 632 };

export interface ActiveCookingSession {
  recipeId: string;
  phase: CookingPhase;
  placedOnCounter: boolean;
  washed: boolean;
  chopped: boolean;
  crackedEggs?: boolean;
  whiskedEggs?: boolean;
  mixed: boolean;
  cookwarePrepared?: boolean;
  butterAdded?: boolean;
  mixturePoured?: boolean;
  cheeseAdded?: boolean;
  omeletteFolded?: boolean;
  applianceTurnedOff?: boolean;
  cookProgress: number; // 0..100
  cookElapsedSec: number;
  overcookSec: number;
  isCookingRunning: boolean;
  isPaused: boolean;
  mistakeWarning: string | null;
  mistakesCount: number;
}

export interface ServedDish {
  id: string;
  recipeId: string;
  name: string;
  dishShape: DishShape;
  foodColor: string;
  accentColor: string;
  servingsLeft: number;
  totalServings: number;
  quality: 'perfect' | 'tasty' | 'slightly-scorched';
  servedAt: string;
}

export interface CookingHistoryItem {
  id: string;
  recipeId: string;
  recipeName: string;
  category: RecipeCategory;
  quality: 'perfect' | 'tasty' | 'slightly-scorched' | 'burnt';
  cookedAt: string;
}

export interface GroceryListItem {
  ingredientId: string;
  quantity: number;
}

interface PersistedKitchenState {
  inventory: Record<string, InventoryEntry>;
  customIngredients: IngredientItem[];
  customRecipes: KitchenRecipe[];
  groceryList: GroceryListItem[];
  cookingBasket: Record<string, number>;
  cookingHistory: CookingHistoryItem[];
  servedDishes: ServedDish[];
  dirtyDishesCount: number;
  counterDirty: boolean;
  cleanUtensilsStored: boolean;
  activeSession: ActiveCookingSession | null;
  kitchenStorage: KitchenStorageItem[];
  stepStoolPos: { x: number; y: number };
  stepStoolCupboard: 'upper-left-cupboard' | 'upper-right-cupboard' | null;
  savedAppliances?: Partial<KitchenApplianceStates>;
}

function getDefaultPersistedState(): PersistedKitchenState {
  return {
    inventory: createStarterInventory(),
    customIngredients: [],
    customRecipes: [],
    groceryList: [],
    cookingBasket: {},
    cookingHistory: [], // Zero fake preloaded history!
    servedDishes: [],
    dirtyDishesCount: 0,
    counterDirty: false,
    cleanUtensilsStored: true,
    activeSession: null,
    kitchenStorage: createStarterKitchenStorage(),
    stepStoolPos: { ...STEP_STOOL_HOME_POS },
    stepStoolCupboard: null,
  };
}

function loadKitchenState(): PersistedKitchenState {
  try {
    const raw = window.localStorage.getItem(KITCHEN_STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedKitchenState>;
    const defaults = getDefaultPersistedState();
    return {
      ...defaults,
      ...parsed,
      inventory: { ...defaults.inventory, ...(parsed.inventory ?? {}) },
      customIngredients: parsed.customIngredients ?? [],
      customRecipes: parsed.customRecipes ?? [],
      groceryList: parsed.groceryList ?? [],
      cookingBasket: parsed.cookingBasket ?? {},
      cookingHistory: parsed.cookingHistory ?? [],
      servedDishes: parsed.servedDishes ?? [],
      activeSession: parsed.activeSession ?? null,
      kitchenStorage:
        Array.isArray(parsed.kitchenStorage) && parsed.kitchenStorage.length > 0
          ? parsed.kitchenStorage
          : defaults.kitchenStorage,
      stepStoolPos: parsed.stepStoolPos ?? defaults.stepStoolPos,
      stepStoolCupboard: parsed.stepStoolCupboard ?? null,
    };
  } catch {
    return getDefaultPersistedState();
  }
}

export interface KitchenApplianceStates {
  fridgeDoorOpen: boolean;
  stoveBurnerOn: boolean;
  stoveHeat: HeatLevel;
  ovenDoorOpen: boolean;
  ovenTemp: number;
  ovenRunning: boolean;
  microwaveTimer: number;
  microwaveRunning: boolean;
  blenderLidClosed: boolean;
  blenderRunning: boolean;
  riceCookerRunning: boolean;
  toasterDown: boolean;
  sinkWaterOn: boolean;
  coffeeBrewing: boolean;
}

export interface RecipeAvailability {
  canCook: boolean;
  missing: { ingredientId: string; name: string; needed: number; have: number; expired?: boolean }[];
}

interface KitchenContextValue {
  // Catalogs & inventory
  allIngredients: IngredientItem[];
  allRecipes: KitchenRecipe[];
  inventory: Record<string, InventoryEntry>;
  cookingBasket: Record<string, number>;
  groceryList: GroceryListItem[];
  cookingHistory: CookingHistoryItem[];
  servedDishes: ServedDish[];
  dirtyDishesCount: number;
  counterDirty: boolean;
  cleanUtensilsStored: boolean;
  activeSession: ActiveCookingSession | null;
  activeRecipe: KitchenRecipe | null;
  currentFoodStage: FoodVisualStage;
  appliances: KitchenApplianceStates;
  kitchenNotice: string | null;

  // Lookups & validation
  getIngredientById: (id: string) => IngredientItem | undefined;
  getRecipeById: (id: string) => KitchenRecipe | undefined;
  checkRecipeAvailability: (recipe: KitchenRecipe) => RecipeAvailability;
  recipeNeedsWashing: (recipe: KitchenRecipe) => boolean;
  recipeNeedsChopping: (recipe: KitchenRecipe) => boolean;

  // Basket & Inventory management
  addToBasket: (ingredientId: string, qty?: number) => { ok: boolean; message: string };
  removeFromBasket: (ingredientId: string, qty?: number) => void;
  clearBasket: () => void;
  collectMissingForActiveRecipe: () => { ok: boolean; message: string };
  discardExpiredIngredient: (ingredientId: string) => void;
  addCustomIngredient: (item: {
    name: string;
    category: IngredientCategory;
    storage: StorageLocation;
    unit: string;
    emoji: string;
    needsWashing: boolean;
    needsChopping: boolean;
  }) => void;

  // Custom recipes
  addCustomRecipe: (recipe: {
    name: string;
    category: RecipeCategory;
    description: string;
    ingredients: RecipeIngredientReq[];
    appliance: ApplianceType;
    idealHeat: HeatLevel;
    idealOvenTemp?: number;
    cookTimeSec: number;
    servings: number;
    dishShape: DishShape;
    foodColor: string;
    accentColor: string;
  }) => KitchenRecipe;

  // Grocery list & free pantry restocking
  addToGroceryList: (ingredientId: string, quantity?: number) => void;
  removeFromGroceryList: (ingredientId: string) => void;
  addMissingRecipeToGroceryList: (recipe: KitchenRecipe) => number;
  addGroceryToKitchen: (ingredientId: string, quantity?: number) => { ok: boolean; message: string };
  removeInventoryQuantity: (ingredientId: string, quantity?: number) => { ok: boolean; message: string };
  restockAllGroceryList: () => { ok: boolean; message: string };
  restockStorageSection: (storage: StorageLocation) => { ok: boolean; message: string };

  // Step-by-step cooking workflow
  startRecipeSession: (recipeId: string) => { ok: boolean; message: string };
  placeBasketOnCounter: () => { ok: boolean; message: string };
  performWashStep: () => { ok: boolean; message: string };
  performChopStep: () => { ok: boolean; message: string };
  performCrackEggsStep: () => { ok: boolean; message: string };
  performWhiskEggsStep: () => { ok: boolean; message: string };
  performMixStep: () => { ok: boolean; message: string };
  prepareCookwareStep: () => { ok: boolean; message: string };
  setupApplianceForRecipe: () => { ok: boolean; message: string };
  performAddButterStep: () => { ok: boolean; message: string };
  performPourMixtureStep: () => { ok: boolean; message: string };
  startCookingAppliance: () => { ok: boolean; message: string };
  performAddCheeseStep: () => { ok: boolean; message: string };
  performFoldOmeletteStep: () => { ok: boolean; message: string };
  turnOffActiveAppliance: () => { ok: boolean; message: string };
  pauseCooking: () => void;
  resumeCooking: () => void;
  plateAndServeDish: () => { ok: boolean; message: string };
  discardBurntDish: () => void;
  cancelCookingSession: () => void;

  // Kitchen Storage, Upper Cupboards & Step Stool
  kitchenStorage: KitchenStorageItem[];
  takeStorageItem: (itemId: string) => { ok: boolean; message: string };
  putBackStorageItem: (itemId: string) => { ok: boolean; message: string };
  moveStorageItemZone: (itemId: string, zone: KitchenStorageZoneId) => void;
  stepStoolPos: { x: number; y: number };
  stepStoolCupboard: 'upper-left-cupboard' | 'upper-right-cupboard' | null;
  stepStoolActionPhase: StepStoolActionPhase;
  activeCupboardZone: 'upper-left-cupboard' | 'upper-right-cupboard';
  setStepStoolPosition: (
    pos: { x: number; y: number },
    cupboard: 'upper-left-cupboard' | 'upper-right-cupboard' | null
  ) => void;
  setStepStoolActionPhase: React.Dispatch<React.SetStateAction<StepStoolActionPhase>>;
  setActiveCupboardZone: React.Dispatch<
    React.SetStateAction<'upper-left-cupboard' | 'upper-right-cupboard'>
  >;

  // Direct appliance controls
  setFridgeDoorOpen: (open: boolean) => void;
  setStoveHeat: (heat: HeatLevel) => void;
  toggleStoveBurner: () => void;
  toggleOvenDoor: () => void;
  setOvenTemp: (temp: number) => void;
  toggleOvenRunning: () => void;
  setMicrowaveTimer: (secs: number) => void;
  toggleMicrowaveRunning: () => void;
  toggleBlenderLid: () => void;
  toggleBlenderRunning: () => void;
  toggleRiceCooker: () => void;
  toggleToaster: () => void;
  toggleSinkWater: () => void;
  brewKitchenCoffee: () => void;

  // Dining, eating & cleanup
  eatServedDish: (dishId: string) => { ok: boolean; message: string };
  drinkKitchenWater: () => void;
  washDirtyDishes: () => { ok: boolean; message: string };
  wipeKitchenCounter: () => { ok: boolean; message: string };
  storeCleanUtensils: () => void;
  resetKitchenData: () => void;
}

const KitchenContext = createContext<KitchenContextValue | null>(null);

export const KitchenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();

  const [data, setData] = useState<PersistedKitchenState>(() => loadKitchenState());
  const [kitchenNotice, setKitchenNotice] = useState<string | null>(null);
  const [stepStoolActionPhase, setStepStoolActionPhase] = useState<StepStoolActionPhase>('idle');
  const [activeCupboardZone, setActiveCupboardZone] = useState<
    'upper-left-cupboard' | 'upper-right-cupboard'
  >('upper-left-cupboard');
  const [appliances, setAppliances] = useState<KitchenApplianceStates>(() => ({
    fridgeDoorOpen: false,
    stoveBurnerOn: false,
    stoveHeat: 'medium',
    ovenDoorOpen: false,
    ovenTemp: 180,
    ovenRunning: false,
    microwaveTimer: 10,
    microwaveRunning: false,
    blenderLidClosed: true,
    blenderRunning: false,
    riceCookerRunning: false,
    toasterDown: false,
    sinkWaterOn: false,
    coffeeBrewing: false,
    ...(loadKitchenState().savedAppliances ?? {}),
  }));

  const flashNotice = useCallback((msg: string) => {
    setKitchenNotice(msg);
  }, []);

  useEffect(() => {
    if (!kitchenNotice) return;
    const id = window.setTimeout(() => setKitchenNotice(null), 3400);
    return () => window.clearTimeout(id);
  }, [kitchenNotice]);

  // Persist kitchen inventory, storage, step stool position, recipe progress & appliance settings
  useEffect(() => {
    try {
      const payload: PersistedKitchenState = {
        ...data,
        savedAppliances: {
          stoveHeat: appliances.stoveHeat,
          stoveBurnerOn: appliances.stoveBurnerOn,
          ovenTemp: appliances.ovenTemp,
          ovenDoorOpen: appliances.ovenDoorOpen,
          microwaveTimer: appliances.microwaveTimer,
          blenderLidClosed: appliances.blenderLidClosed,
          riceCookerRunning: appliances.riceCookerRunning,
        },
      };
      window.localStorage.setItem(KITCHEN_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [data, appliances]);

  const allIngredients = useMemo(
    () => [...BASE_INGREDIENTS, ...data.customIngredients],
    [data.customIngredients]
  );

  const allRecipes = useMemo(
    () => [...BASE_RECIPES, ...data.customRecipes],
    [data.customRecipes]
  );

  const getIngredientById = useCallback(
    (id: string) => allIngredients.find((i) => i.id === id),
    [allIngredients]
  );

  const getRecipeById = useCallback(
    (id: string) => allRecipes.find((r) => r.id === id),
    [allRecipes]
  );

  const activeRecipe = useMemo(
    () => (data.activeSession ? getRecipeById(data.activeSession.recipeId) ?? null : null),
    [data.activeSession, getRecipeById]
  );

  const recipeNeedsWashing = useCallback(
    (recipe: KitchenRecipe) =>
      recipe.ingredients.some((req) => getIngredientById(req.ingredientId)?.needsWashing),
    [getIngredientById]
  );

  const recipeNeedsChopping = useCallback(
    (recipe: KitchenRecipe) =>
      recipe.ingredients.some((req) => getIngredientById(req.ingredientId)?.needsChopping),
    [getIngredientById]
  );

  const checkRecipeAvailability = useCallback(
    (recipe: KitchenRecipe): RecipeAvailability => {
      const missing: RecipeAvailability['missing'] = [];
      for (const req of recipe.ingredients) {
        const meta = getIngredientById(req.ingredientId);
        const entry = data.inventory[req.ingredientId];
        const isExpired = entry ? entry.daysLeft <= 0 : false;
        const have = entry && !isExpired ? entry.quantity : 0;
        if (have < req.quantity) {
          missing.push({
            ingredientId: req.ingredientId,
            name: meta?.name ?? req.ingredientId,
            needed: req.quantity,
            have,
            expired: isExpired,
          });
        }
      }
      return { canCook: missing.length === 0, missing };
    },
    [data.inventory, getIngredientById]
  );

  // Derive visual food stage for FoodRenderer
  const currentFoodStage: FoodVisualStage = useMemo(() => {
    const s = data.activeSession;
    if (!s) return 'raw';
    if (s.phase === 'burnt') return 'burnt';
    if (s.phase === 'ready') return 'plated';
    if (s.phase === 'cook') return s.isCookingRunning || s.cookProgress > 0 ? 'cooking' : 'mixed';
    if (s.mixed) return 'mixed';
    if (s.chopped) return 'chopped';
    if (s.washed) return 'washed';
    return 'raw';
  }, [data.activeSession]);

  // Real-time cooking progress & overcooking/burning timer!
  useEffect(() => {
    const session = data.activeSession;
    if (!session || !activeRecipe) return;
    if (!session.isCookingRunning || session.isPaused) return;
    if (session.phase !== 'cook' && session.phase !== 'ready') return;

    const timer = window.setInterval(() => {
      setData((prev) => {
        const cur = prev.activeSession;
        if (!cur || !cur.isCookingRunning || cur.isPaused) return prev;
        const recipe = [...BASE_RECIPES, ...prev.customRecipes].find((r) => r.id === cur.recipeId);
        if (!recipe) return prev;

        // Calculate speed & mistake warnings based on heat / oven temp!
        let speedMultiplier = 1;
        let warning: string | null = null;
        let extraOvercook = 0;

        if (recipe.appliance === 'stove') {
          if (appliances.stoveHeat === 'high' && recipe.idealHeat !== 'high') {
            speedMultiplier = 1.45;
            extraOvercook = 1;
            warning = `Stove heat is HIGH (ideal: ${recipe.idealHeat.toUpperCase()}) — risk of scorching!`;
          } else if (appliances.stoveHeat === 'low' && recipe.idealHeat === 'high') {
            speedMultiplier = 0.65;
            warning = `Heat is too LOW (ideal: HIGH) — cooking slowly!`;
          }
        } else if (recipe.appliance === 'oven' && recipe.idealOvenTemp) {
          if (appliances.ovenTemp > recipe.idealOvenTemp + 15) {
            speedMultiplier = 1.4;
            extraOvercook = 1;
            warning = `Oven is too HOT (${appliances.ovenTemp}°C vs ideal ${recipe.idealOvenTemp}°C) — watch for burning!`;
          } else if (appliances.ovenTemp < recipe.idealOvenTemp - 15) {
            speedMultiplier = 0.65;
            warning = `Oven is too COOL (${appliances.ovenTemp}°C vs ideal ${recipe.idealOvenTemp}°C) — baking slowly!`;
          }
        }

        if (cur.cookProgress < 100) {
          const stepPct = (100 / Math.max(4, recipe.cookTimeSec)) * speedMultiplier;
          const nextPct = Math.min(100, cur.cookProgress + stepPct);
          const nextPhase: CookingPhase = nextPct >= 100 ? 'ready' : 'cook';
          return {
            ...prev,
            activeSession: {
              ...cur,
              cookProgress: nextPct,
              cookElapsedSec: cur.cookElapsedSec + 1,
              phase: nextPhase,
              mistakeWarning:
                nextPct >= 100
                  ? 'Dish is DONE! Plate & serve now before it overcooks!'
                  : warning,
              mistakesCount: warning ? cur.mistakesCount + 1 : cur.mistakesCount,
            },
          };
        } else {
          // Food is already 100% cooked — leaving heat-based appliances running causes overcooking -> burning!
          const canBurn =
            recipe.appliance === 'stove' ||
            recipe.appliance === 'oven' ||
            recipe.appliance === 'microwave' ||
            recipe.appliance === 'toaster';

          if (!canBurn) {
            return {
              ...prev,
              activeSession: {
                ...cur,
                isCookingRunning: false,
                phase: 'ready',
                mistakeWarning: null,
              },
            };
          }

          const nextOvercook = cur.overcookSec + 1 + extraOvercook;
          if (nextOvercook >= 9) {
            // BURNT!
            const historyEntry: CookingHistoryItem = {
              id: `cook-${Date.now()}`,
              recipeId: recipe.id,
              recipeName: recipe.name,
              category: recipe.category,
              quality: 'burnt',
              cookedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            return {
              ...prev,
              dirtyDishesCount: prev.dirtyDishesCount + 1,
              counterDirty: true,
              cookingHistory: [historyEntry, ...prev.cookingHistory].slice(0, 40),
              activeSession: {
                ...cur,
                phase: 'burnt',
                isCookingRunning: false,
                overcookSec: nextOvercook,
                mistakeWarning: 'OH NO! Food burned from overcooking! Discard & clean to try again.',
                mistakesCount: cur.mistakesCount + 1,
              },
            };
          }

          return {
            ...prev,
            activeSession: {
              ...cur,
              overcookSec: nextOvercook,
              mistakeWarning:
                nextOvercook >= 4
                  ? `⚠️ BURNING WARNING (${9 - nextOvercook}s)! Plate dish or turn off heat now!`
                  : 'Dish is ready! Turn off appliance & plate before it burns.',
            },
          };
        }
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    data.activeSession?.isCookingRunning,
    data.activeSession?.isPaused,
    data.activeSession?.phase,
    activeRecipe,
    appliances.stoveHeat,
    appliances.ovenTemp,
  ]);

  // Turn off stove/oven/microwave animations automatically when food burns
  useEffect(() => {
    if (data.activeSession?.phase === 'burnt') {
      setAppliances((prev) => ({
        ...prev,
        stoveBurnerOn: false,
        ovenRunning: false,
        microwaveRunning: false,
        toasterDown: false,
      }));
    }
  }, [data.activeSession?.phase]);

  // Standalone microwave countdown when used manually outside an active session
  useEffect(() => {
    if (!appliances.microwaveRunning || data.activeSession?.isCookingRunning) return;
    const id = window.setInterval(() => {
      setAppliances((prev) => {
        if (prev.microwaveTimer <= 1) {
          return { ...prev, microwaveTimer: 0, microwaveRunning: false };
        }
        return { ...prev, microwaveTimer: prev.microwaveTimer - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [appliances.microwaveRunning, data.activeSession?.isCookingRunning]);

  // Basket actions
  const addToBasket = useCallback(
    (ingredientId: string, qty = 1): { ok: boolean; message: string } => {
      const meta = getIngredientById(ingredientId);
      const entry = data.inventory[ingredientId];
      if (!meta || !entry || entry.quantity <= 0) {
        return { ok: false, message: `${meta?.name ?? 'Item'} is out of stock! Restock it free in the Grocery Market.` };
      }
      if (entry.daysLeft <= 0) {
        return { ok: false, message: `${meta.name} has expired! Discard & restock from Grocery Store.` };
      }
      const inBasket = data.cookingBasket[ingredientId] ?? 0;
      if (inBasket + qty > entry.quantity) {
        return { ok: false, message: `Only ${entry.quantity} ${meta.unit} of ${meta.name} available.` };
      }
      setData((prev) => ({
        ...prev,
        cookingBasket: {
          ...prev.cookingBasket,
          [ingredientId]: (prev.cookingBasket[ingredientId] ?? 0) + qty,
        },
      }));
      return { ok: true, message: `Added ${qty} ${meta.name} to cooking basket.` };
    },
    [data.inventory, data.cookingBasket, getIngredientById]
  );

  const removeFromBasket = useCallback((ingredientId: string, qty = 1) => {
    setData((prev) => {
      const cur = prev.cookingBasket[ingredientId] ?? 0;
      const next = cur - qty;
      const copy = { ...prev.cookingBasket };
      if (next <= 0) delete copy[ingredientId];
      else copy[ingredientId] = next;
      return { ...prev, cookingBasket: copy };
    });
  }, []);

  const clearBasket = useCallback(() => {
    setData((prev) => ({ ...prev, cookingBasket: {} }));
  }, []);

  const collectMissingForActiveRecipe = useCallback((): { ok: boolean; message: string } => {
    if (!activeRecipe) return { ok: false, message: 'Select a recipe first.' };
    const missingNames: string[] = [];
    const nextBasket = { ...data.cookingBasket };

    for (const req of activeRecipe.ingredients) {
      const entry = data.inventory[req.ingredientId];
      const meta = getIngredientById(req.ingredientId);
      const freshQty = entry && entry.daysLeft > 0 ? entry.quantity : 0;
      const already = nextBasket[req.ingredientId] ?? 0;
      if (freshQty < req.quantity) {
        missingNames.push(meta?.name ?? req.ingredientId);
      } else if (already < req.quantity) {
        nextBasket[req.ingredientId] = req.quantity;
      }
    }

    setData((prev) => ({ ...prev, cookingBasket: nextBasket }));
    if (missingNames.length > 0) {
      const msg = `Missing fresh stock: ${missingNames.join(', ')}. Restock at Grocery Store!`;
      flashNotice(msg);
      return { ok: false, message: msg };
    }
    const msg = `Collected all ingredients for ${activeRecipe.name} into your basket!`;
    flashNotice(msg);
    playTransientAnim('INTERACTING', 900);
    return { ok: true, message: msg };
  }, [activeRecipe, data.cookingBasket, data.inventory, getIngredientById, flashNotice, playTransientAnim]);

  const discardExpiredIngredient = useCallback(
    (ingredientId: string) => {
      const meta = getIngredientById(ingredientId);
      setData((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [ingredientId]: { ingredientId, quantity: 0, daysLeft: meta?.shelfLifeDays ?? 7 },
        },
      }));
      flashNotice(`Discarded expired ${meta?.name ?? ingredientId}. Add to Grocery List to restock!`);
    },
    [getIngredientById, flashNotice]
  );

  const addCustomIngredient = useCallback(
    (item: {
      name: string;
      category: IngredientCategory;
      storage: StorageLocation;
      unit: string;
      emoji: string;
      needsWashing: boolean;
      needsChopping: boolean;
    }) => {
      const trimmed = item.name.trim();
      if (!trimmed) return;
      const id = `custom-ing-${Date.now()}`;
      const newIng: IngredientItem = {
        id,
        name: trimmed,
        category: item.category,
        storage: item.storage,
        unit: item.unit.trim() || 'pcs',
        color: '#FF9FCB',
        accent: '#A8D8FF',
        emoji: item.emoji || '🧁',
        needsWashing: item.needsWashing,
        needsChopping: item.needsChopping,
        shelfLifeDays: 10,
        isCustom: true,
      };
      setData((prev) => ({
        ...prev,
        customIngredients: [...prev.customIngredients, newIng],
        inventory: {
          ...prev.inventory,
          [id]: { ingredientId: id, quantity: 4, daysLeft: 10 },
        },
      }));
      flashNotice(`Added custom ingredient "${trimmed}" to ${item.storage}!`);
    },
    [flashNotice]
  );

  const addCustomRecipe = useCallback(
    (recipe: {
      name: string;
      category: RecipeCategory;
      description: string;
      ingredients: RecipeIngredientReq[];
      appliance: ApplianceType;
      idealHeat: HeatLevel;
      idealOvenTemp?: number;
      cookTimeSec: number;
      servings: number;
      dishShape: DishShape;
      foodColor: string;
      accentColor: string;
    }): KitchenRecipe => {
      const created: KitchenRecipe = {
        id: `custom-recipe-${Date.now()}`,
        name: recipe.name.trim() || 'My Signature Dish',
        category: recipe.category,
        description: recipe.description.trim() || 'A custom homemade pastel kitchen creation.',
        ingredients: recipe.ingredients,
        prepTimeMin: 6,
        cookTimeSec: Math.max(6, Math.min(25, recipe.cookTimeSec)),
        appliance: recipe.appliance,
        idealHeat: recipe.idealHeat,
        idealOvenTemp: recipe.idealOvenTemp ?? 180,
        servings: Math.max(1, recipe.servings),
        dishShape: recipe.dishShape,
        foodColor: recipe.foodColor,
        accentColor: recipe.accentColor,
        prepSteps: ['Wash fresh produce, chop ingredients, and mix well.'],
        cookSteps: [`Cook carefully using ${recipe.appliance} until ready.`],
        isCustom: true,
      };
      setData((prev) => ({
        ...prev,
        customRecipes: [created, ...prev.customRecipes],
      }));
      flashNotice(`Saved custom recipe "${created.name}" to Recipe Book!`);
      return created;
    },
    [flashNotice]
  );

  // Grocery list & Store
  const addToGroceryList = useCallback(
    (ingredientId: string, quantity = 3) => {
      setData((prev) => {
        const existing = prev.groceryList.find((g) => g.ingredientId === ingredientId);
        if (existing) {
          return {
            ...prev,
            groceryList: prev.groceryList.map((g) =>
              g.ingredientId === ingredientId ? { ...g, quantity: g.quantity + quantity } : g
            ),
          };
        }
        return {
          ...prev,
          groceryList: [...prev.groceryList, { ingredientId, quantity }],
        };
      });
    },
    []
  );

  const removeFromGroceryList = useCallback((ingredientId: string) => {
    setData((prev) => ({
      ...prev,
      groceryList: prev.groceryList.filter((g) => g.ingredientId !== ingredientId),
    }));
  }, []);

  const addMissingRecipeToGroceryList = useCallback(
    (recipe: KitchenRecipe): number => {
      const check = checkRecipeAvailability(recipe);
      for (const m of check.missing) {
        addToGroceryList(m.ingredientId, Math.max(2, m.needed - m.have));
      }
      if (check.missing.length > 0) {
        flashNotice(`Added ${check.missing.length} missing ingredient(s) to Grocery List!`);
      }
      return check.missing.length;
    },
    [checkRecipeAvailability, addToGroceryList, flashNotice]
  );

  const addGroceryToKitchen = useCallback(
    (ingredientId: string, quantity = 3): { ok: boolean; message: string } => {
      const meta = getIngredientById(ingredientId);
      if (!meta) return { ok: false, message: 'Ingredient not found.' };
      const safeQty = Math.max(1, Math.min(99, Math.round(quantity)));
      setData((prev) => {
        const cur = prev.inventory[ingredientId];
        const prevFreshQty = cur && cur.daysLeft > 0 ? cur.quantity : 0;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            [ingredientId]: {
              ingredientId,
              quantity: prevFreshQty + safeQty,
              daysLeft: meta.shelfLifeDays,
            },
          },
          groceryList: prev.groceryList.filter((g) => g.ingredientId !== ingredientId),
        };
      });
      const msg = `Added +${safeQty} ${meta.name} to your ${meta.storage} ♡`;
      flashNotice(msg);
      return { ok: true, message: msg };
    },
    [getIngredientById, flashNotice]
  );

  const removeInventoryQuantity = useCallback(
    (ingredientId: string, quantity = 1): { ok: boolean; message: string } => {
      const meta = getIngredientById(ingredientId);
      if (!meta) return { ok: false, message: 'Ingredient not found.' };
      const safeQty = Math.max(1, Math.round(quantity));
      setData((prev) => {
        const cur = prev.inventory[ingredientId];
        const prevFreshQty = cur && cur.daysLeft > 0 ? cur.quantity : 0;
        const nextQty = Math.max(0, prevFreshQty - safeQty);
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            [ingredientId]: {
              ingredientId,
              quantity: nextQty,
              daysLeft: cur?.daysLeft ?? meta.shelfLifeDays,
            },
          },
        };
      });
      const msg = `Updated ${meta.name} stock in ${meta.storage}.`;
      flashNotice(msg);
      return { ok: true, message: msg };
    },
    [getIngredientById, flashNotice]
  );

  const restockAllGroceryList = useCallback((): { ok: boolean; message: string } => {
    if (data.groceryList.length === 0) return { ok: false, message: 'Your grocery basket is empty.' };
    setData((prev) => {
      const nextInv = { ...prev.inventory };
      for (const item of prev.groceryList) {
        const meta = allIngredients.find((i) => i.id === item.ingredientId);
        if (!meta) continue;
        const cur = nextInv[item.ingredientId];
        const prevFresh = cur && cur.daysLeft > 0 ? cur.quantity : 0;
        nextInv[item.ingredientId] = {
          ingredientId: item.ingredientId,
          quantity: prevFresh + item.quantity,
          daysLeft: meta.shelfLifeDays,
        };
      }
      return {
        ...prev,
        inventory: nextInv,
        groceryList: [],
      };
    });
    const msg = 'Added all groceries to your Refrigerator, Freezer & Pantry ♡';
    flashNotice(msg);
    playTransientAnim('CELEBRATING', 1200);
    return { ok: true, message: msg };
  }, [data.groceryList, allIngredients, flashNotice, playTransientAnim]);

  const restockStorageSection = useCallback(
    (storage: StorageLocation): { ok: boolean; message: string } => {
      const sectionLabel =
        storage === 'fridge' ? 'Refrigerator' : storage === 'freezer' ? 'Freezer' : 'Pantry';
      setData((prev) => {
        const nextInv = { ...prev.inventory };
        for (const ing of allIngredients) {
          if (ing.storage !== storage) continue;
          const cur = nextInv[ing.id];
          const prevFresh = cur && cur.daysLeft > 0 ? cur.quantity : 0;
          nextInv[ing.id] = {
            ingredientId: ing.id,
            quantity: Math.max(prevFresh, 6),
            daysLeft: ing.shelfLifeDays,
          };
        }
        return {
          ...prev,
          inventory: nextInv,
        };
      });
      const msg = `Restocked your entire ${sectionLabel} with fresh ingredients ♡`;
      flashNotice(msg);
      playTransientAnim('CELEBRATING', 1100);
      return { ok: true, message: msg };
    },
    [allIngredients, flashNotice, playTransientAnim]
  );

  // ================= STEP-BY-STEP COOKING WORKFLOW =================

  const startRecipeSession = useCallback(
    (recipeId: string): { ok: boolean; message: string } => {
      const recipe = getRecipeById(recipeId);
      if (!recipe) return { ok: false, message: 'Recipe not found.' };

      setData((prev) => ({
        ...prev,
        activeSession: {
          recipeId: recipe.id,
          phase: 'collect',
          placedOnCounter: false,
          washed: !recipeNeedsWashing(recipe),
          chopped: !recipeNeedsChopping(recipe),
          crackedEggs: recipe.id !== 'omelette',
          whiskedEggs: recipe.id !== 'omelette',
          mixed: false,
          cookwarePrepared: false,
          butterAdded: recipe.id !== 'omelette',
          mixturePoured: recipe.id !== 'omelette',
          cheeseAdded: recipe.id !== 'omelette',
          omeletteFolded: recipe.id !== 'omelette',
          applianceTurnedOff: false,
          cookProgress: 0,
          cookElapsedSec: 0,
          overcookSec: 0,
          isCookingRunning: false,
          isPaused: false,
          mistakeWarning: null,
          mistakesCount: 0,
        },
      }));
      const msg = `Selected "${recipe.name}" — Step 1: Collect ingredients from Fridge & Pantry!`;
      flashNotice(msg);
      return { ok: true, message: msg };
    },
    [getRecipeById, recipeNeedsWashing, recipeNeedsChopping, flashNotice]
  );

  const placeBasketOnCounter = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) {
      return { ok: false, message: 'Select a recipe first!' };
    }
    const missing: string[] = [];
    for (const req of activeRecipe.ingredients) {
      const inBasket = data.cookingBasket[req.ingredientId] ?? 0;
      const entry = data.inventory[req.ingredientId];
      const meta = getIngredientById(req.ingredientId);
      if (!entry || entry.daysLeft <= 0) {
        missing.push(`${meta?.name ?? req.ingredientId} (expired/missing)`);
      } else if (inBasket < req.quantity) {
        missing.push(`${meta?.name ?? req.ingredientId} (need ${req.quantity}, have ${inBasket} in basket)`);
      }
    }

    if (missing.length > 0) {
      const warn = `Cannot start prep yet — missing in basket: ${missing.join(', ')}.`;
      setData((prev) =>
        prev.activeSession
          ? {
              ...prev,
              activeSession: {
                ...prev.activeSession,
                mistakeWarning: warn,
                mistakesCount: prev.activeSession.mistakesCount + 1,
              },
            }
          : prev
      );
      return { ok: false, message: warn };
    }

    // Warn if extra unrelated ingredients are in basket (allow continuing, or alert gently)
    const reqIds = new Set(activeRecipe.ingredients.map((r) => r.ingredientId));
    const extras = Object.keys(data.cookingBasket).filter((id) => !reqIds.has(id) && data.cookingBasket[id] > 0);
    const extraWarn =
      extras.length > 0
        ? `Note: extra ingredient(s) in basket (${extras.map((id) => getIngredientById(id)?.name ?? id).join(', ')}) won't be used.`
        : null;

    const needsWash = recipeNeedsWashing(activeRecipe);
    const nextPhase: CookingPhase = needsWash ? 'wash' : 'prep';
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              placedOnCounter: true,
              phase: nextPhase,
              mistakeWarning: extraWarn,
            },
          }
        : prev
    );
    playTransientAnim('INTERACTING', 1000);
    const msg = needsWash
      ? 'Ingredients placed on counter! Next: Wash produce at the Sink.'
      : 'Ingredients placed on counter! Next: Chop & mix on the prep counter.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [
    data.activeSession,
    data.cookingBasket,
    data.inventory,
    activeRecipe,
    getIngredientById,
    recipeNeedsWashing,
    playTransientAnim,
    flashNotice,
  ]);

  const performWashStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.placedOnCounter) {
      return { ok: false, message: 'Place your basket ingredients on the counter first!' };
    }
    setAppliances((prev) => ({ ...prev, sinkWaterOn: true }));
    playTransientAnim('WASHING', 1800);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              washed: true,
              phase: 'prep',
              mistakeWarning: null,
            },
          }
        : prev
    );
    window.setTimeout(() => {
      setAppliances((prev) => ({ ...prev, sinkWaterOn: false }));
    }, 1800);
    const msg = 'Produce washed crisp & clean! Next: Chop and mix on the counter.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const performChopStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.washed) {
      const warn = 'Wash fresh vegetables/fruits at the Sink before chopping!';
      setData((prev) =>
        prev.activeSession
          ? { ...prev, activeSession: { ...prev.activeSession, mistakeWarning: warn } }
          : prev
      );
      return { ok: false, message: warn };
    }
    playTransientAnim('CHOPPING', 1800);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            counterDirty: true,
            activeSession: {
              ...prev.activeSession,
              chopped: true,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = 'Ingredients finely chopped! Next: Mix everything in the bowl.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const performCrackEggsStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.chopped) {
      return { ok: false, message: 'Chop the tomato and onion before cracking the eggs!' };
    }
    playTransientAnim('INTERACTING', 1200);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              crackedEggs: true,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = 'Cracked 2 fresh eggs cleanly into the pastel mixing bowl! Next: Whisk the eggs.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const performWhiskEggsStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.crackedEggs) {
      return { ok: false, message: 'Crack the eggs into the bowl before whisking!' };
    }
    playTransientAnim('MIXING', 1500);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              whiskedEggs: true,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = 'Whisked the eggs fluffy and golden! Next: Fold in the chopped vegetables.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const performMixStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.chopped) {
      const warn = 'Chop your ingredients on the cutting board before mixing!';
      setData((prev) =>
        prev.activeSession
          ? { ...prev, activeSession: { ...prev.activeSession, mistakeWarning: warn } }
          : prev
      );
      return { ok: false, message: warn };
    }
    if (activeRecipe.id === 'omelette' && !data.activeSession.whiskedEggs) {
      return { ok: false, message: 'Crack & whisk the eggs before mixing in the vegetables!' };
    }
    playTransientAnim('MIXING', 1800);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              mixed: true,
              phase: 'cook',
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = `Mixed & ready! Next: Prepare cookware and set up the ${activeRecipe.appliance.toUpperCase()}.`;
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const prepareCookwareStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.mixed) {
      return { ok: false, message: 'Finish mixing your ingredients before preparing cookware!' };
    }
    playTransientAnim('INTERACTING', 1000);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              cookwarePrepared: true,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = `Cookware placed and ready on the ${activeRecipe.appliance}! Next: Turn on and set heat/temperature.`;
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const setupApplianceForRecipe = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.cookwarePrepared) {
      return { ok: false, message: 'Prepare the pan/tray/cookware first!' };
    }
    if (activeRecipe.appliance === 'stove') {
      setAppliances((prev) => ({
        ...prev,
        stoveBurnerOn: true,
        stoveHeat: activeRecipe.idealHeat,
      }));
      const msg = `Stove burner ON at ${activeRecipe.idealHeat.toUpperCase()} heat!`;
      flashNotice(msg);
      return { ok: true, message: msg };
    }
    if (activeRecipe.appliance === 'oven') {
      const targetTemp = activeRecipe.idealOvenTemp ?? 180;
      setAppliances((prev) => ({
        ...prev,
        ovenDoorOpen: false,
        ovenTemp: targetTemp,
      }));
      const msg = `Oven preheated to ${targetTemp}°C with door closed!`;
      flashNotice(msg);
      return { ok: true, message: msg };
    }
    if (activeRecipe.appliance === 'blender') {
      setAppliances((prev) => ({ ...prev, blenderLidClosed: true }));
      const msg = 'Blender lid latched securely!';
      flashNotice(msg);
      return { ok: true, message: msg };
    }
    if (activeRecipe.appliance === 'microwave') {
      setAppliances((prev) => ({ ...prev, microwaveTimer: activeRecipe.cookTimeSec }));
      const msg = `Microwave timer set to ${activeRecipe.cookTimeSec}s!`;
      flashNotice(msg);
      return { ok: true, message: msg };
    }
    if (activeRecipe.appliance === 'rice-cooker') {
      const msg = 'Added measured water & closed Rice Cooker lid!';
      flashNotice(msg);
      return { ok: true, message: msg };
    }
    return { ok: true, message: 'Appliance ready!' };
  }, [data.activeSession, activeRecipe, flashNotice]);

  const performAddButterStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.cookwarePrepared || !appliances.stoveBurnerOn) {
      return { ok: false, message: 'Place the frying pan and turn ON the stove first!' };
    }
    playTransientAnim('FRYING', 1200);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              butterAdded: true,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = 'Butter is sizzling golden in the pan! Next: Pour in the egg & veggie mixture.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, appliances.stoveBurnerOn, playTransientAnim, flashNotice]);

  const performPourMixtureStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.butterAdded) {
      return { ok: false, message: 'Melt butter in the pan before pouring the egg mixture!' };
    }
    playTransientAnim('FRYING', 1400);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              mixturePoured: true,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = 'Poured egg & veggie mixture evenly into the pan! Start cooking and watch the timer.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const performAddCheeseStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (data.activeSession.cookProgress < 100) {
      return { ok: false, message: 'Let the omelette cook until 100% set before adding cheese!' };
    }
    playTransientAnim('COOKING', 1200);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              cheeseAdded: true,
              overcookSec: 0, // Reset overcook grace while finishing steps!
              mistakeWarning: 'Cheese melting! Gently fold the omelette next.',
            },
          }
        : prev
    );
    const msg = 'Sprinkled melted cheese across the fluffy omelette! Next: Fold the omelette.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const performFoldOmeletteStep = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (!data.activeSession.cheeseAdded) {
      return { ok: false, message: 'Add the melted cheese before folding the omelette!' };
    }
    playTransientAnim('FRYING', 1300);
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              omeletteFolded: true,
              overcookSec: 0,
              mistakeWarning: 'Omelette folded perfectly! Turn OFF the stove before plating.',
            },
          }
        : prev
    );
    const msg = 'Folded the golden veggie cheese omelette! Turn OFF the stove and transfer to a plate.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const turnOffActiveAppliance = useCallback((): { ok: boolean; message: string } => {
    setAppliances((prev) => ({
      ...prev,
      stoveBurnerOn: false,
      ovenRunning: false,
      microwaveRunning: false,
      blenderRunning: false,
      riceCookerRunning: false,
      toasterDown: false,
    }));
    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              isCookingRunning: false,
              applianceTurnedOff: true,
              overcookSec: 0,
              mistakeWarning: null,
            },
          }
        : prev
    );
    const msg = 'Appliance turned OFF safely! Ready to plate & serve your dish.';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [flashNotice]);

  const startCookingAppliance = useCallback((): { ok: boolean; message: string } => {
    if (!data.activeSession || !activeRecipe) return { ok: false, message: 'No active recipe.' };
    if (data.activeSession.phase !== 'cook') {
      return { ok: false, message: 'Finish prepping & mixing ingredients before cooking!' };
    }

    // Real appliance mistake validations!
    if (activeRecipe.appliance === 'oven' && appliances.ovenDoorOpen) {
      const warn = 'Close the Oven door before starting to bake!';
      setData((prev) =>
        prev.activeSession
          ? { ...prev, activeSession: { ...prev.activeSession, mistakeWarning: warn } }
          : prev
      );
      return { ok: false, message: warn };
    }
    if (activeRecipe.appliance === 'blender' && !appliances.blenderLidClosed) {
      const warn = 'Close the Blender lid before turning it on — avoid a pastel splash!';
      setData((prev) =>
        prev.activeSession
          ? { ...prev, activeSession: { ...prev.activeSession, mistakeWarning: warn } }
          : prev
      );
      return { ok: false, message: warn };
    }

    // Activate matching appliance
    setAppliances((prev) => ({
      ...prev,
      stoveBurnerOn: activeRecipe.appliance === 'stove' ? true : prev.stoveBurnerOn,
      ovenRunning: activeRecipe.appliance === 'oven' ? true : prev.ovenRunning,
      microwaveRunning: activeRecipe.appliance === 'microwave' ? true : prev.microwaveRunning,
      microwaveTimer: activeRecipe.appliance === 'microwave' ? activeRecipe.cookTimeSec : prev.microwaveTimer,
      blenderRunning: activeRecipe.appliance === 'blender' ? true : prev.blenderRunning,
      riceCookerRunning: activeRecipe.appliance === 'rice-cooker' ? true : prev.riceCookerRunning,
      toasterDown: activeRecipe.appliance === 'toaster' ? true : prev.toasterDown,
    }));

    setData((prev) =>
      prev.activeSession
        ? {
            ...prev,
            activeSession: {
              ...prev.activeSession,
              isCookingRunning: true,
              isPaused: false,
              mistakeWarning: null,
            },
          }
        : prev
    );

    playTransientAnim(
      activeRecipe.appliance === 'blender'
        ? 'MIXING'
        : activeRecipe.appliance === 'oven'
        ? 'BAKING'
        : activeRecipe.appliance === 'stove'
        ? 'FRYING'
        : 'COOKING',
      2400
    );
    const msg = `Cooking ${activeRecipe.name} on ${activeRecipe.appliance}! Watch the timer & heat.`;
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [
    data.activeSession,
    activeRecipe,
    appliances.ovenDoorOpen,
    appliances.blenderLidClosed,
    playTransientAnim,
    flashNotice,
  ]);

  const pauseCooking = useCallback(() => {
    setData((prev) =>
      prev.activeSession
        ? { ...prev, activeSession: { ...prev.activeSession, isPaused: true } }
        : prev
    );
  }, []);

  const resumeCooking = useCallback(() => {
    setData((prev) =>
      prev.activeSession
        ? { ...prev, activeSession: { ...prev.activeSession, isPaused: false } }
        : prev
    );
  }, []);

  const plateAndServeDish = useCallback((): { ok: boolean; message: string } => {
    const s = data.activeSession;
    if (!s || !activeRecipe) return { ok: false, message: 'No dish is currently cooking.' };
    if (s.phase !== 'ready') {
      return { ok: false, message: 'Wait until cooking reaches 100% before plating!' };
    }

    const quality: ServedDish['quality'] =
      s.overcookSec >= 4 ? 'slightly-scorched' : s.mistakesCount === 0 ? 'perfect' : 'tasty';

    const served: ServedDish = {
      id: `dish-${Date.now()}`,
      recipeId: activeRecipe.id,
      name: activeRecipe.name,
      dishShape: activeRecipe.dishShape,
      foodColor: activeRecipe.foodColor,
      accentColor: activeRecipe.accentColor,
      servingsLeft: activeRecipe.servings,
      totalServings: activeRecipe.servings,
      quality,
      servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyItem: CookingHistoryItem = {
      id: `hist-${Date.now()}`,
      recipeId: activeRecipe.id,
      recipeName: activeRecipe.name,
      category: activeRecipe.category,
      quality,
      cookedAt: served.servedAt,
    };

    // Deduct used ingredients from inventory cleanly
    setData((prev) => {
      const nextInv = { ...prev.inventory };
      for (const req of activeRecipe.ingredients) {
        const entry = nextInv[req.ingredientId];
        if (entry) {
          nextInv[req.ingredientId] = {
            ...entry,
            quantity: Math.max(0, entry.quantity - req.quantity),
          };
        }
      }
      return {
        ...prev,
        inventory: nextInv,
        cookingBasket: {},
        servedDishes: [served, ...prev.servedDishes].slice(0, 6),
        cookingHistory: [historyItem, ...prev.cookingHistory].slice(0, 40),
        counterDirty: true,
        activeSession: null,
      };
    });

    // Turn off appliances
    setAppliances((prev) => ({
      ...prev,
      stoveBurnerOn: false,
      ovenRunning: false,
      microwaveRunning: false,
      blenderRunning: false,
      riceCookerRunning: false,
      toasterDown: false,
    }));

    playTransientAnim('SERVING', 1800);
    const msg = `Plated & served ${activeRecipe.name} (${quality})! Ready to enjoy ♡`;
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.activeSession, activeRecipe, playTransientAnim, flashNotice]);

  const discardBurntDish = useCallback(() => {
    setData((prev) => ({
      ...prev,
      cookingBasket: {},
      activeSession: null,
    }));
    playTransientAnim('CLEANING', 1200);
    flashNotice('Discarded burnt dish into trash. Wash the pan at the Sink and try again!');
  }, [playTransientAnim, flashNotice]);

  const cancelCookingSession = useCallback(() => {
    setAppliances((prev) => ({
      ...prev,
      stoveBurnerOn: false,
      ovenRunning: false,
      microwaveRunning: false,
      blenderRunning: false,
      riceCookerRunning: false,
      toasterDown: false,
    }));
    setData((prev) => ({ ...prev, activeSession: null }));
    flashNotice('Cooking session canceled. Unused ingredients remain in your inventory.');
  }, [flashNotice]);

  // ================= DIRECT APPLIANCE CONTROLS =================

  const setFridgeDoorOpen = useCallback((open: boolean) => {
    setAppliances((prev) => ({ ...prev, fridgeDoorOpen: open }));
  }, []);

  const setStoveHeat = useCallback((heat: HeatLevel) => {
    setAppliances((prev) => ({ ...prev, stoveHeat: heat }));
  }, []);

  const toggleStoveBurner = useCallback(() => {
    setAppliances((prev) => ({ ...prev, stoveBurnerOn: !prev.stoveBurnerOn }));
  }, []);

  const toggleOvenDoor = useCallback(() => {
    setAppliances((prev) => ({
      ...prev,
      ovenDoorOpen: !prev.ovenDoorOpen,
      ovenRunning: !prev.ovenDoorOpen ? false : prev.ovenRunning,
    }));
  }, []);

  const setOvenTemp = useCallback((temp: number) => {
    setAppliances((prev) => ({ ...prev, ovenTemp: temp }));
  }, []);

  const toggleOvenRunning = useCallback(() => {
    setAppliances((prev) => {
      if (prev.ovenDoorOpen && !prev.ovenRunning) {
        flashNotice('Close the Oven door before turning it on!');
        return prev;
      }
      return { ...prev, ovenRunning: !prev.ovenRunning };
    });
  }, [flashNotice]);

  const setMicrowaveTimer = useCallback((secs: number) => {
    setAppliances((prev) => ({ ...prev, microwaveTimer: Math.max(5, Math.min(120, secs)) }));
  }, []);

  const toggleMicrowaveRunning = useCallback(() => {
    setAppliances((prev) => ({
      ...prev,
      microwaveRunning: !prev.microwaveRunning,
      microwaveTimer: prev.microwaveTimer <= 0 ? 15 : prev.microwaveTimer,
    }));
  }, []);

  const toggleBlenderLid = useCallback(() => {
    setAppliances((prev) => ({
      ...prev,
      blenderLidClosed: !prev.blenderLidClosed,
      blenderRunning: prev.blenderLidClosed ? false : prev.blenderRunning,
    }));
  }, []);

  const toggleBlenderRunning = useCallback(() => {
    setAppliances((prev) => {
      if (!prev.blenderLidClosed && !prev.blenderRunning) {
        flashNotice('Latch the Blender lid first!');
        return prev;
      }
      return { ...prev, blenderRunning: !prev.blenderRunning };
    });
  }, [flashNotice]);

  const toggleRiceCooker = useCallback(() => {
    setAppliances((prev) => ({ ...prev, riceCookerRunning: !prev.riceCookerRunning }));
  }, []);

  const toggleToaster = useCallback(() => {
    setAppliances((prev) => ({ ...prev, toasterDown: !prev.toasterDown }));
  }, []);

  const toggleSinkWater = useCallback(() => {
    setAppliances((prev) => ({ ...prev, sinkWaterOn: !prev.sinkWaterOn }));
  }, []);

  const brewKitchenCoffee = useCallback(() => {
    setAppliances((prev) => ({ ...prev, coffeeBrewing: true }));
    playTransientAnim('DRINKING', 2400);
    flashNotice('Brewing a fresh pastel latte ☕');
    window.setTimeout(() => {
      setAppliances((prev) => ({ ...prev, coffeeBrewing: false }));
    }, 2400);
  }, [playTransientAnim, flashNotice]);

  // ================= DINING, EATING & CLEANUP =================

  const eatServedDish = useCallback(
    (dishId: string): { ok: boolean; message: string } => {
      const target = data.servedDishes.find((d) => d.id === dishId);
      if (!target) return { ok: false, message: 'Dish not found on table.' };

      playTransientAnim('EATING', 2200);
      const finishedPlate = target.servingsLeft <= 1;

      setData((prev) => ({
        ...prev,
        servedDishes: prev.servedDishes
          .map((d) => (d.id === dishId ? { ...d, servingsLeft: d.servingsLeft - 1 } : d))
          .filter((d) => d.servingsLeft > 0),
        dirtyDishesCount: finishedPlate ? prev.dirtyDishesCount + 1 : prev.dirtyDishesCount,
      }));

      const msg = finishedPlate
        ? `Finished ${target.name}! Delicious! Dirty plate moved to Kitchen Sink.`
        : `Enjoyed a serving of ${target.name}! (${target.servingsLeft - 1} serving(s) left)`;
      flashNotice(msg);
      return { ok: true, message: msg };
    },
    [data.servedDishes, playTransientAnim, flashNotice]
  );

  const drinkKitchenWater = useCallback(() => {
    playTransientAnim('DRINKING', 1800);
    flashNotice('Refreshing glass of chilled water! 💧');
  }, [playTransientAnim, flashNotice]);

  const washDirtyDishes = useCallback((): { ok: boolean; message: string } => {
    if (data.dirtyDishesCount <= 0) {
      return { ok: false, message: 'All dishes are already sparkling clean!' };
    }
    setAppliances((prev) => ({ ...prev, sinkWaterOn: true }));
    playTransientAnim('WASHING', 2000);
    const washedCount = data.dirtyDishesCount;
    setData((prev) => ({
      ...prev,
      dirtyDishesCount: 0,
      cleanUtensilsStored: false,
    }));
    window.setTimeout(() => {
      setAppliances((prev) => ({ ...prev, sinkWaterOn: false }));
    }, 2000);
    const msg = `Washed ${washedCount} dirty dish(es) sparkling clean! Store clean utensils in cabinets.`;
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.dirtyDishesCount, playTransientAnim, flashNotice]);

  const wipeKitchenCounter = useCallback((): { ok: boolean; message: string } => {
    if (!data.counterDirty) {
      return { ok: false, message: 'Kitchen countertops are already spotless!' };
    }
    playTransientAnim('CLEANING', 1800);
    setData((prev) => ({ ...prev, counterDirty: false }));
    const msg = 'Wiped kitchen counters sparkling clean ♡';
    flashNotice(msg);
    return { ok: true, message: msg };
  }, [data.counterDirty, playTransientAnim, flashNotice]);

  const storeCleanUtensils = useCallback(() => {
    setData((prev) => ({ ...prev, cleanUtensilsStored: true }));
    playTransientAnim('INTERACTING', 1000);
    flashNotice('Stored clean plates & utensils neatly inside kitchen cabinets!');
  }, [playTransientAnim, flashNotice]);

  const takeStorageItem = useCallback(
    (itemId: string): { ok: boolean; message: string } => {
      const target = data.kitchenStorage.find((it) => it.id === itemId);
      if (!target) return { ok: false, message: 'Item not found.' };
      if (target.quantity - target.inUseCount <= 0) {
        return { ok: false, message: `All ${target.name} are already out on the counter.` };
      }
      setData((prev) => ({
        ...prev,
        kitchenStorage: prev.kitchenStorage.map((it) =>
          it.id === itemId ? { ...it, inUseCount: it.inUseCount + 1 } : it
        ),
      }));
      playTransientAnim('INTERACTING', 900);
      const msg = `Took ${target.name} onto your kitchen counter!`;
      flashNotice(msg);
      return { ok: true, message: msg };
    },
    [data.kitchenStorage, playTransientAnim, flashNotice]
  );

  const putBackStorageItem = useCallback(
    (itemId: string): { ok: boolean; message: string } => {
      const target = data.kitchenStorage.find((it) => it.id === itemId);
      if (!target || target.inUseCount <= 0) {
        return { ok: false, message: 'No items on counter to put back.' };
      }
      setData((prev) => ({
        ...prev,
        kitchenStorage: prev.kitchenStorage.map((it) =>
          it.id === itemId ? { ...it, inUseCount: Math.max(0, it.inUseCount - 1) } : it
        ),
      }));
      playTransientAnim('INTERACTING', 900);
      const msg = `Put ${target.name} neatly back into storage!`;
      flashNotice(msg);
      return { ok: true, message: msg };
    },
    [data.kitchenStorage, playTransientAnim, flashNotice]
  );

  const moveStorageItemZone = useCallback(
    (itemId: string, zone: KitchenStorageZoneId) => {
      setData((prev) => ({
        ...prev,
        kitchenStorage: prev.kitchenStorage.map((it) =>
          it.id === itemId ? { ...it, zone } : it
        ),
      }));
      flashNotice('Updated kitchen storage organization!');
    },
    [flashNotice]
  );

  const setStepStoolPosition = useCallback(
    (
      pos: { x: number; y: number },
      cupboard: 'upper-left-cupboard' | 'upper-right-cupboard' | null
    ) => {
      setData((prev) => ({
        ...prev,
        stepStoolPos: { x: Math.round(pos.x), y: Math.round(pos.y) },
        stepStoolCupboard: cupboard,
      }));
    },
    []
  );

  const resetKitchenData = useCallback(() => {
    window.localStorage.removeItem(KITCHEN_STORAGE_KEY);
    setData(getDefaultPersistedState());
    flashNotice('Kitchen inventory & recipes reset.');
  }, [flashNotice]);

  return (
    <KitchenContext.Provider
      value={{
        allIngredients,
        allRecipes,
        inventory: data.inventory,
        cookingBasket: data.cookingBasket,
        groceryList: data.groceryList,
        cookingHistory: data.cookingHistory,
        servedDishes: data.servedDishes,
        dirtyDishesCount: data.dirtyDishesCount,
        counterDirty: data.counterDirty,
        cleanUtensilsStored: data.cleanUtensilsStored,
        activeSession: data.activeSession,
        activeRecipe,
        currentFoodStage,
        appliances,
        kitchenNotice,
        getIngredientById,
        getRecipeById,
        checkRecipeAvailability,
        recipeNeedsWashing,
        recipeNeedsChopping,
        addToBasket,
        removeFromBasket,
        clearBasket,
        collectMissingForActiveRecipe,
        discardExpiredIngredient,
        addCustomIngredient,
        addCustomRecipe,
        addToGroceryList,
        removeFromGroceryList,
        addMissingRecipeToGroceryList,
        addGroceryToKitchen,
        removeInventoryQuantity,
        restockAllGroceryList,
        restockStorageSection,
        startRecipeSession,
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
        kitchenStorage: data.kitchenStorage,
        takeStorageItem,
        putBackStorageItem,
        moveStorageItemZone,
        stepStoolPos: data.stepStoolPos,
        stepStoolCupboard: data.stepStoolCupboard,
        stepStoolActionPhase,
        activeCupboardZone,
        setStepStoolPosition,
        setStepStoolActionPhase,
        setActiveCupboardZone,
        setFridgeDoorOpen,
        setStoveHeat,
        toggleStoveBurner,
        toggleOvenDoor,
        setOvenTemp,
        toggleOvenRunning,
        setMicrowaveTimer,
        toggleMicrowaveRunning,
        toggleBlenderLid,
        toggleBlenderRunning,
        toggleRiceCooker,
        toggleToaster,
        toggleSinkWater,
        brewKitchenCoffee,
        eatServedDish,
        drinkKitchenWater,
        washDirtyDishes,
        wipeKitchenCounter,
        storeCleanUtensils,
        resetKitchenData,
      }}
    >
      {children}
    </KitchenContext.Provider>
  );
};

export function useKitchen() {
  const ctx = useContext(KitchenContext);
  if (!ctx) throw new Error('useKitchen must be used within KitchenProvider');
  return ctx;
}

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useKitchen } from '../kitchen/CookingController';
import { SavedFlowerBouquet } from './FlowerArrangementSystem';
import {
  DEFAULT_EDIBLE_SLOTS,
  DEFAULT_FLOWER_SLOTS,
  EDIBLE_CROPS,
  FLOWER_SPECIES,
  GREENHOUSE_PLANTS,
  GreenhousePotStyle,
  PlantedBedSlot,
} from './PlantGrowthSystem';

export const GARDEN_STORAGE_KEY = 'sriyas-world-garden-v1';

export type GardenLightingPresetId =
  | 'morning-sun'
  | 'afternoon'
  | 'golden-hour'
  | 'sunset-glow'
  | 'fairy-evening'
  | 'midnight-magic';

export type FountainStyleId = 'pastel-marble' | 'rose-quartz' | 'sky-ceramic';
export type PathwayStyleId = 'curved-stone' | 'pastel-stepping' | 'rose-brick';
export type GardenModalTab = 'flowers' | 'edibles' | 'greenhouse' | 'florist' | 'ambience';

export const GARDEN_LIGHTING_PRESETS: {
  id: GardenLightingPresetId;
  label: string;
  emoji: string;
  tint: string;
  lanternsOn: boolean;
  firefliesOn: boolean;
}[] = [
  { id: 'morning-sun', label: 'Morning Sunshine', emoji: '🌅', tint: 'rgba(255, 246, 214, 0.14)', lanternsOn: false, firefliesOn: false },
  { id: 'afternoon', label: 'Afternoon Garden', emoji: '☀️', tint: 'transparent', lanternsOn: false, firefliesOn: false },
  { id: 'golden-hour', label: 'Golden Hour', emoji: '🌇', tint: 'rgba(255, 198, 130, 0.22)', lanternsOn: true, firefliesOn: false },
  { id: 'sunset-glow', label: 'Sunset Glow', emoji: '🌸', tint: 'rgba(255, 159, 203, 0.2)', lanternsOn: true, firefliesOn: true },
  { id: 'fairy-evening', label: 'Fairy-Light Evening', emoji: '✨', tint: 'rgba(130, 110, 210, 0.22)', lanternsOn: true, firefliesOn: true },
  { id: 'midnight-magic', label: 'Magical Midnight', emoji: '🌙', tint: 'rgba(24, 30, 74, 0.34)', lanternsOn: true, firefliesOn: true },
];

export interface GreenhousePlantState {
  plantId: string;
  potStyle: GreenhousePotStyle;
  health: number; // 0..100
  wateredCount: number;
}

export interface PersistedGardenState {
  flowerSlots: PlantedBedSlot[];
  edibleSlots: PlantedBedSlot[];
  greenhousePlants: GreenhousePlantState[];
  harvestedFlowers: Record<string, number>;
  harvestedCrops: Record<string, number>;
  savedBouquets: SavedFlowerBouquet[];
  displayedBouquetId: string | null;
  lightingPreset: GardenLightingPresetId;
  fountainStyle: FountainStyleId;
  pathwayStyle: PathwayStyleId;
  fairyLightsOn: boolean;
  birdFeederFilled: boolean;
}

const DEFAULT_GREENHOUSE: GreenhousePlantState[] = GREENHOUSE_PLANTS.map((p, idx) => ({
  plantId: p.id,
  potStyle: (['pink-ceramic', 'terracotta', 'blue-ceramic', 'lavender-ceramic', 'cream-marble'] as GreenhousePotStyle[])[idx % 5],
  health: 92,
  wateredCount: 1,
}));

const DEFAULT_GARDEN_STATE: PersistedGardenState = {
  flowerSlots: DEFAULT_FLOWER_SLOTS,
  edibleSlots: DEFAULT_EDIBLE_SLOTS,
  greenhousePlants: DEFAULT_GREENHOUSE,
  harvestedFlowers: { 'pink-rose': 2, lavender: 2, tulip: 1 },
  harvestedCrops: {},
  savedBouquets: [],
  displayedBouquetId: null,
  lightingPreset: 'afternoon',
  fountainStyle: 'pastel-marble',
  pathwayStyle: 'pastel-stepping',
  fairyLightsOn: true,
  birdFeederFilled: true,
};

function loadGardenState(): PersistedGardenState {
  try {
    const raw = window.localStorage.getItem(GARDEN_STORAGE_KEY);
    if (!raw) return DEFAULT_GARDEN_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedGardenState>;
    return {
      ...DEFAULT_GARDEN_STATE,
      ...parsed,
      flowerSlots: Array.isArray(parsed.flowerSlots) ? parsed.flowerSlots : DEFAULT_FLOWER_SLOTS,
      edibleSlots: Array.isArray(parsed.edibleSlots) ? parsed.edibleSlots : DEFAULT_EDIBLE_SLOTS,
      greenhousePlants: Array.isArray(parsed.greenhousePlants) ? parsed.greenhousePlants : DEFAULT_GREENHOUSE,
      savedBouquets: Array.isArray(parsed.savedBouquets) ? parsed.savedBouquets : [],
    };
  } catch {
    return DEFAULT_GARDEN_STATE;
  }
}

interface BotanicalGardenContextValue {
  garden: PersistedGardenState;
  activeTab: GardenModalTab;
  setActiveTab: (tab: GardenModalTab) => void;
  plantFlowerInSlot: (slotId: string, speciesId: string) => void;
  plantEdibleInSlot: (slotId: string, cropId: string) => void;
  careForSlot: (kind: 'flower' | 'edible', slotId: string, action: 'water' | 'fertilize' | 'prune' | 'weed') => void;
  harvestSlot: (kind: 'flower' | 'edible', slotId: string) => { ok: boolean; message: string };
  waterAllGarden: () => void;
  careGreenhousePlant: (plantId: string, action: 'water' | 'repot', potStyle?: GreenhousePotStyle) => void;
  createBouquet: (
    name: string,
    flowerIds: string[],
    vaseStyle: SavedFlowerBouquet['vaseStyle'],
    ribbonColor: string
  ) => { ok: boolean; message: string };
  setDisplayedBouquet: (id: string | null) => void;
  updateGardenStyle: (patch: {
    lightingPreset?: GardenLightingPresetId;
    fountainStyle?: FountainStyleId;
    pathwayStyle?: PathwayStyleId;
    fairyLightsOn?: boolean;
    birdFeederFilled?: boolean;
  }) => void;
}

const BotanicalGardenContext = createContext<BotanicalGardenContextValue | null>(null);

export const BotanicalGardenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();
  const { addGroceryToKitchen } = useKitchen();

  const [garden, setGarden] = useState<PersistedGardenState>(loadGardenState);
  const [activeTab, setActiveTab] = useState<GardenModalTab>('flowers');

  useEffect(() => {
    try {
      window.localStorage.setItem(GARDEN_STORAGE_KEY, JSON.stringify(garden));
    } catch {
      // ignore quota errors
    }
  }, [garden]);

  // Real gentle background growth progression for watered slots
  useEffect(() => {
    const id = window.setInterval(() => {
      setGarden((prev) => ({
        ...prev,
        flowerSlots: prev.flowerSlots.map((s) =>
          s.watered && s.growth < 100
            ? { ...s, growth: Math.min(100, s.growth + (s.fertilized ? 6 : 3)) }
            : s
        ),
        edibleSlots: prev.edibleSlots.map((s) =>
          s.watered && s.growth < 100
            ? { ...s, growth: Math.min(100, s.growth + (s.fertilized ? 7 : 4)) }
            : s
        ),
      }));
    }, 12000);
    return () => window.clearInterval(id);
  }, []);

  const plantFlowerInSlot = useCallback(
    (slotId: string, speciesId: string) => {
      playTransientAnim('WATERING', 900);
      setGarden((prev) => ({
        ...prev,
        flowerSlots: prev.flowerSlots.map((s) =>
          s.slotId === slotId
            ? { ...s, speciesId, growth: 25, watered: true, fertilized: false, hasWeeds: false, pruned: false }
            : s
        ),
      }));
    },
    [playTransientAnim]
  );

  const plantEdibleInSlot = useCallback(
    (slotId: string, cropId: string) => {
      playTransientAnim('WATERING', 900);
      setGarden((prev) => ({
        ...prev,
        edibleSlots: prev.edibleSlots.map((s) =>
          s.slotId === slotId
            ? { ...s, speciesId: cropId, growth: 25, watered: true, fertilized: false, hasWeeds: false, pruned: false }
            : s
        ),
      }));
    },
    [playTransientAnim]
  );

  const careForSlot = useCallback(
    (kind: 'flower' | 'edible', slotId: string, action: 'water' | 'fertilize' | 'prune' | 'weed') => {
      playTransientAnim(action === 'water' ? 'WATERING' : 'INTERACTING', 900);
      setGarden((prev) => {
        const key = kind === 'flower' ? 'flowerSlots' : 'edibleSlots';
        return {
          ...prev,
          [key]: prev[key].map((s) => {
            if (s.slotId !== slotId) return s;
            if (action === 'water') return { ...s, watered: true, growth: Math.min(100, s.growth + 22) };
            if (action === 'fertilize') return { ...s, fertilized: true, growth: Math.min(100, s.growth + 28) };
            if (action === 'prune') return { ...s, pruned: true, growth: Math.min(100, s.growth + 12) };
            return { ...s, hasWeeds: false, growth: Math.min(100, s.growth + 10) };
          }),
        };
      });
    },
    [playTransientAnim]
  );

  const harvestSlot = useCallback(
    (kind: 'flower' | 'edible', slotId: string) => {
      const list = kind === 'flower' ? garden.flowerSlots : garden.edibleSlots;
      const slot = list.find((s) => s.slotId === slotId);
      if (!slot || slot.growth < 90) {
        return { ok: false, message: 'Water or fertilize this plant until it reaches 90%+ blooming to harvest!' };
      }

      playTransientAnim('CELEBRATING', 1100);
      if (kind === 'flower') {
        const def = FLOWER_SPECIES.find((f) => f.id === slot.speciesId);
        setGarden((prev) => ({
          ...prev,
          harvestedFlowers: {
            ...prev.harvestedFlowers,
            [slot.speciesId]: (prev.harvestedFlowers[slot.speciesId] ?? 0) + 2,
          },
          flowerSlots: prev.flowerSlots.map((s) =>
            s.slotId === slotId ? { ...s, growth: 55, watered: false, pruned: false } : s
          ),
        }));
        return { ok: true, message: `Picked 2 fresh ${def?.name ?? 'flowers'} for the Florist Studio! 🌸` };
      }

      const crop = EDIBLE_CROPS.find((c) => c.id === slot.speciesId);
      // Sync freshly harvested garden fruits & veggies straight into Sriya's real Kitchen inventory!
      if (crop) {
        addGroceryToKitchen(crop.kitchenIngredientId, 2);
      }
      setGarden((prev) => ({
        ...prev,
        harvestedCrops: {
          ...prev.harvestedCrops,
          [slot.speciesId]: (prev.harvestedCrops[slot.speciesId] ?? 0) + 2,
        },
        edibleSlots: prev.edibleSlots.map((s) =>
          s.slotId === slotId ? { ...s, growth: 45, watered: false } : s
        ),
      }));
      return {
        ok: true,
        message: `Harvested fresh ${crop?.name ?? 'produce'} & added +2 directly to Sriya’s Kitchen inventory! 🍓`,
      };
    },
    [garden.flowerSlots, garden.edibleSlots, playTransientAnim, addGroceryToKitchen]
  );

  const waterAllGarden = useCallback(() => {
    playTransientAnim('WATERING', 1200);
    setGarden((prev) => ({
      ...prev,
      flowerSlots: prev.flowerSlots.map((s) => ({ ...s, watered: true, growth: Math.min(100, s.growth + 18) })),
      edibleSlots: prev.edibleSlots.map((s) => ({ ...s, watered: true, growth: Math.min(100, s.growth + 18) })),
      greenhousePlants: prev.greenhousePlants.map((p) => ({
        ...p,
        health: Math.min(100, p.health + 10),
        wateredCount: p.wateredCount + 1,
      })),
    }));
  }, [playTransientAnim]);

  const careGreenhousePlant = useCallback(
    (plantId: string, action: 'water' | 'repot', potStyle?: GreenhousePotStyle) => {
      playTransientAnim(action === 'water' ? 'WATERING' : 'INTERACTING', 900);
      setGarden((prev) => ({
        ...prev,
        greenhousePlants: prev.greenhousePlants.map((p) => {
          if (p.plantId !== plantId) return p;
          if (action === 'water') {
            return { ...p, health: Math.min(100, p.health + 12), wateredCount: p.wateredCount + 1 };
          }
          return { ...p, potStyle: potStyle ?? p.potStyle, health: 100 };
        }),
      }));
    },
    [playTransientAnim]
  );

  const createBouquet = useCallback(
    (
      name: string,
      flowerIds: string[],
      vaseStyle: SavedFlowerBouquet['vaseStyle'],
      ribbonColor: string
    ) => {
      if (flowerIds.length < 2) {
        return { ok: false, message: 'Select at least 2 flowers to craft a luxury bouquet!' };
      }
      playTransientAnim('CELEBRATING', 1200);
      const id = `bq-${Date.now()}`;
      const bouquet: SavedFlowerBouquet = {
        id,
        name: name.trim() || 'Sriya’s Pastel Dream Bouquet',
        flowerIds,
        vaseStyle,
        ribbonColor,
        createdAt: new Date().toLocaleDateString(),
      };
      setGarden((prev) => ({
        ...prev,
        savedBouquets: [bouquet, ...prev.savedBouquets].slice(0, 16),
        displayedBouquetId: id,
      }));
      return { ok: true, message: `Crafted "${bouquet.name}" & placed it on display! 💐` };
    },
    [playTransientAnim]
  );

  const setDisplayedBouquet = useCallback((id: string | null) => {
    setGarden((prev) => ({ ...prev, displayedBouquetId: id }));
  }, []);

  const updateGardenStyle = useCallback(
    (patch: {
      lightingPreset?: GardenLightingPresetId;
      fountainStyle?: FountainStyleId;
      pathwayStyle?: PathwayStyleId;
      fairyLightsOn?: boolean;
      birdFeederFilled?: boolean;
    }) => {
      setGarden((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  return React.createElement(
    BotanicalGardenContext.Provider,
    {
      value: {
        garden,
        activeTab,
        setActiveTab,
        plantFlowerInSlot,
        plantEdibleInSlot,
        careForSlot,
        harvestSlot,
        waterAllGarden,
        careGreenhousePlant,
        createBouquet,
        setDisplayedBouquet,
        updateGardenStyle,
      },
    },
    children
  );
};

export function useBotanicalGarden(): BotanicalGardenContextValue {
  const ctx = useContext(BotanicalGardenContext);
  if (!ctx) throw new Error('useBotanicalGarden must be used within BotanicalGardenProvider');
  return ctx;
}

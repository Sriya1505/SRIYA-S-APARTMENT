import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import {
  DEFAULT_LINEN_ITEMS,
  DETERGENT_PRODUCTS,
  DRY_PROGRAMS,
  DryProgramId,
  FABRIC_CARE_ACTIVITIES,
  IronHeatId,
  LAUNDRY_BASKET_CATEGORIES,
  LaundryBasketCategoryId,
  LinenStorageItem,
  WASH_PROGRAMS,
  WashProgramId,
  WashSpinId,
  WashTempId,
} from './LaundryInventory';

export const LAUNDRY_STORAGE_KEY = 'sriyas-world-laundry-v1';

export type GarmentLaundryStage =
  | 'dirty-hamper'
  | 'sorted-basket'
  | 'in-washer'
  | 'wet-clean'
  | 'in-dryer'
  | 'air-drying'
  | 'dry-unfolded'
  | 'folded'
  | 'ironed';

export interface LaundryGarmentItem {
  id: string;
  name: string;
  category: LaundryBasketCategoryId;
  color: string;
  stage: GarmentLaundryStage;
  needsIroning?: boolean;
  wardrobeItemId?: string;
}

export interface PersistedLaundryState {
  simulationMode: 'casual' | 'realistic';
  garments: LaundryGarmentItem[];
  detergentUses: Record<string, number>;
  selectedDetergentId: string;
  selectedSoftenerId: string | null;
  selectedBoosterId: string | null;
  washerDoorOpen: boolean;
  washerDetergentAdded: boolean;
  washerProgram: WashProgramId;
  washerTemp: WashTempId;
  washerSpin: WashSpinId;
  washerRunning: boolean;
  washerProgress: number;
  dryerDoorOpen: boolean;
  dryerProgram: DryProgramId;
  dryerRunning: boolean;
  dryerProgress: number;
  ironHeat: IronHeatId;
  linenCabinetOpen: boolean;
  linens: LinenStorageItem[];
  completedLoadsCount: number;
  completedCareTasksCount: number;
}

function buildInitialDetergentUses(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of DETERGENT_PRODUCTS) out[d.id] = d.maxUses;
  return out;
}

const STARTER_LAUNDRY_ITEMS: LaundryGarmentItem[] = [
  { id: 'lg-1', name: 'Pastel Pink Oversized Sweater', category: 'colors', color: '#FF9FCB', stage: 'dirty-hamper', needsIroning: false },
  { id: 'lg-2', name: 'Baby-Blue Pleated Skirt', category: 'colors', color: '#A8D8FF', stage: 'dirty-hamper', needsIroning: true },
  { id: 'lg-3', name: 'Crisp White Cotton Shirt', category: 'whites', color: '#FFF8F5', stage: 'dirty-hamper', needsIroning: true },
  { id: 'lg-4', name: 'Fluffy Pink Bath Towel', category: 'towels', color: '#FF9FCB', stage: 'sorted-basket', needsIroning: false },
  { id: 'lg-5', name: 'Lavender Silk Lounge Dress', category: 'delicates', color: '#CDBBFF', stage: 'sorted-basket', needsIroning: true },
];

const DEFAULT_LAUNDRY_STATE: PersistedLaundryState = {
  simulationMode: 'casual',
  garments: STARTER_LAUNDRY_ITEMS,
  detergentUses: buildInitialDetergentUses(),
  selectedDetergentId: 'ariel-detergent',
  selectedSoftenerId: 'comfort-conditioner',
  selectedBoosterId: null,
  washerDoorOpen: false,
  washerDetergentAdded: false,
  washerProgram: 'cotton',
  washerTemp: 'warm-40',
  washerSpin: 1000,
  washerRunning: false,
  washerProgress: 0,
  dryerDoorOpen: false,
  dryerProgram: 'normal-warm',
  dryerRunning: false,
  dryerProgress: 0,
  ironHeat: 'medium',
  linenCabinetOpen: false,
  linens: DEFAULT_LINEN_ITEMS,
  completedLoadsCount: 0,
  completedCareTasksCount: 0,
};

function loadLaundryState(): PersistedLaundryState {
  try {
    const raw = window.localStorage.getItem(LAUNDRY_STORAGE_KEY);
    if (!raw) return DEFAULT_LAUNDRY_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedLaundryState>;
    return {
      ...DEFAULT_LAUNDRY_STATE,
      ...parsed,
      garments: Array.isArray(parsed.garments) ? parsed.garments : STARTER_LAUNDRY_ITEMS,
      detergentUses: { ...buildInitialDetergentUses(), ...(parsed.detergentUses ?? {}) },
      linens: Array.isArray(parsed.linens) ? parsed.linens : DEFAULT_LINEN_ITEMS,
      washerRunning: false,
      dryerRunning: false,
    };
  } catch {
    return DEFAULT_LAUNDRY_STATE;
  }
}

export type LaundryModalTab =
  | 'board'
  | 'sort'
  | 'washer'
  | 'dryer'
  | 'fold'
  | 'iron'
  | 'care'
  | 'linens';

interface LaundryContextValue {
  laundry: PersistedLaundryState;
  activeTab: LaundryModalTab;
  setActiveTab: (tab: LaundryModalTab) => void;
  setSimulationMode: (mode: 'casual' | 'realistic') => void;
  // Sorting & Hamper
  addWornOutfitToHamper: (name: string, category: LaundryBasketCategoryId, color: string) => void;
  sortGarmentToBasket: (garmentId: string) => void;
  sortAllDirtyGarments: () => void;
  // Washer
  toggleWasherDoor: () => void;
  loadBasketIntoWasher: (category: LaundryBasketCategoryId) => { ok: boolean; message: string };
  selectDetergent: (detergentId: string) => void;
  selectSoftener: (softenerId: string | null) => void;
  selectBooster: (boosterId: string | null) => void;
  addDetergentToWasher: () => { ok: boolean; message: string };
  refillDetergent: (detergentId: string) => void;
  setWasherSettings: (patch: {
    washerProgram?: WashProgramId;
    washerTemp?: WashTempId;
    washerSpin?: WashSpinId;
  }) => void;
  startOrPauseWasher: () => { ok: boolean; message: string };
  unloadWasherToWet: () => { ok: boolean; message: string };
  // Dryer & Air-Drying Rack
  toggleDryerDoor: () => void;
  transferWetToDryer: () => { ok: boolean; message: string };
  hangWetOnDryingRack: (garmentId?: string) => { ok: boolean; message: string };
  setDryerProgram: (prog: DryProgramId) => void;
  startOrPauseDryer: () => { ok: boolean; message: string };
  collectDryClothes: () => { ok: boolean; message: string };
  // Folding Island & Wardrobe Connection
  foldGarment: (garmentId: string) => string;
  foldAllDryClothes: () => string;
  putFoldedAwayToWardrobe: () => { count: number; message: string };
  // Ironing & Steaming
  setIronHeat: (heat: IronHeatId) => void;
  ironOrSteamGarment: (garmentId: string, mode: 'iron' | 'steam') => { ok: boolean; message: string };
  // Fabric Care & Linen Storage
  performFabricCare: (activityId: string) => string;
  toggleLinenCabinet: () => void;
  useOrFoldLinen: (linenId: string, action: 'take' | 'fold-return') => string;
}

const LaundryContext = createContext<LaundryContextValue | null>(null);

export const LaundryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();
  const [laundry, setLaundry] = useState<PersistedLaundryState>(() => loadLaundryState());
  const [activeTab, setActiveTab] = useState<LaundryModalTab>('board');

  useEffect(() => {
    try {
      window.localStorage.setItem(LAUNDRY_STORAGE_KEY, JSON.stringify(laundry));
    } catch {
      // ignore storage errors
    }
  }, [laundry]);

  // Live Washer Progress Timer
  useEffect(() => {
    if (!laundry.washerRunning) return;
    const prog = WASH_PROGRAMS.find((p) => p.id === laundry.washerProgram) ?? WASH_PROGRAMS[1];
    const stepPerTick = 100 / (prog.durationSec * 4);
    const id = window.setInterval(() => {
      setLaundry((prev) => {
        if (!prev.washerRunning) return prev;
        const next = Math.min(100, prev.washerProgress + stepPerTick);
        if (next >= 100) {
          return {
            ...prev,
            washerRunning: false,
            washerProgress: 100,
            washerDetergentAdded: false,
          };
        }
        return { ...prev, washerProgress: next };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [laundry.washerRunning, laundry.washerProgram]);

  // Live Dryer Progress Timer
  useEffect(() => {
    if (!laundry.dryerRunning) return;
    const prog = DRY_PROGRAMS.find((p) => p.id === laundry.dryerProgram) ?? DRY_PROGRAMS[2];
    const stepPerTick = 100 / (prog.durationSec * 4);
    const id = window.setInterval(() => {
      setLaundry((prev) => {
        if (!prev.dryerRunning) return prev;
        const next = Math.min(100, prev.dryerProgress + stepPerTick);
        if (next >= 100) {
          return {
            ...prev,
            dryerRunning: false,
            dryerProgress: 100,
          };
        }
        return { ...prev, dryerProgress: next };
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [laundry.dryerRunning, laundry.dryerProgram]);

  const setSimulationMode = useCallback((mode: 'casual' | 'realistic') => {
    setLaundry((prev) => ({ ...prev, simulationMode: mode }));
  }, []);

  const addWornOutfitToHamper = useCallback(
    (name: string, category: LaundryBasketCategoryId, color: string) => {
      const item: LaundryGarmentItem = {
        id: `lg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name,
        category,
        color,
        stage: 'dirty-hamper',
        needsIroning: category === 'whites' || category === 'colors' || category === 'delicates',
      };
      setLaundry((prev) => ({ ...prev, garments: [item, ...prev.garments] }));
      playTransientAnim('INTERACTING', 800);
    },
    [playTransientAnim]
  );

  const sortGarmentToBasket = useCallback(
    (garmentId: string) => {
      setLaundry((prev) => ({
        ...prev,
        garments: prev.garments.map((g) =>
          g.id === garmentId && g.stage === 'dirty-hamper' ? { ...g, stage: 'sorted-basket' } : g
        ),
      }));
      playTransientAnim('INTERACTING', 800);
    },
    [playTransientAnim]
  );

  const sortAllDirtyGarments = useCallback(() => {
    setLaundry((prev) => ({
      ...prev,
      garments: prev.garments.map((g) =>
        g.stage === 'dirty-hamper' ? { ...g, stage: 'sorted-basket' } : g
      ),
    }));
    playTransientAnim('INTERACTING', 1100);
  }, [playTransientAnim]);

  const toggleWasherDoor = useCallback(() => {
    setLaundry((prev) => {
      if (prev.washerRunning) return prev;
      return { ...prev, washerDoorOpen: !prev.washerDoorOpen };
    });
    playTransientAnim('INTERACTING', 700);
  }, [playTransientAnim]);

  const loadBasketIntoWasher = useCallback(
    (category: LaundryBasketCategoryId): { ok: boolean; message: string } => {
      if (laundry.washerRunning) {
        return { ok: false, message: 'Wait for the running wash cycle to finish first!' };
      }
      const matching = laundry.garments.filter(
        (g) => g.stage === 'sorted-basket' && g.category === category
      );
      if (matching.length === 0) {
        return { ok: false, message: 'No sorted clothes in that basket yet — sort dirty clothes first!' };
      }
      const catMeta = LAUNDRY_BASKET_CATEGORIES.find((c) => c.id === category);
      setLaundry((prev) => ({
        ...prev,
        washerDoorOpen: true,
        washerProgress: 0,
        washerProgram: catMeta?.recommendedProgram ?? prev.washerProgram,
        washerTemp: catMeta?.recommendedTemp ?? prev.washerTemp,
        garments: prev.garments.map((g) =>
          g.stage === 'sorted-basket' && g.category === category ? { ...g, stage: 'in-washer' } : g
        ),
      }));
      playTransientAnim('INTERACTING', 1100);
      return {
        ok: true,
        message: `Loaded ${matching.length} ${catMeta?.label ?? category} item(s) into the washing machine!`,
      };
    },
    [laundry.garments, laundry.washerRunning, playTransientAnim]
  );

  const selectDetergent = useCallback((detergentId: string) => {
    setLaundry((prev) => ({ ...prev, selectedDetergentId: detergentId }));
  }, []);

  const selectSoftener = useCallback((softenerId: string | null) => {
    setLaundry((prev) => ({ ...prev, selectedSoftenerId: softenerId }));
  }, []);

  const selectBooster = useCallback((boosterId: string | null) => {
    setLaundry((prev) => ({ ...prev, selectedBoosterId: boosterId }));
  }, []);

  const refillDetergent = useCallback((detergentId: string) => {
    const prod = DETERGENT_PRODUCTS.find((d) => d.id === detergentId);
    if (!prod) return;
    setLaundry((prev) => ({
      ...prev,
      detergentUses: { ...prev.detergentUses, [detergentId]: prod.maxUses },
    }));
  }, []);

  const addDetergentToWasher = useCallback((): { ok: boolean; message: string } => {
    const det = DETERGENT_PRODUCTS.find((d) => d.id === laundry.selectedDetergentId);
    if (!det) return { ok: false, message: 'Select a detergent from the shelf first.' };
    const soft = laundry.selectedSoftenerId
      ? DETERGENT_PRODUCTS.find((d) => d.id === laundry.selectedSoftenerId)
      : null;
    const boost = laundry.selectedBoosterId
      ? DETERGENT_PRODUCTS.find((d) => d.id === laundry.selectedBoosterId)
      : null;

    setLaundry((prev) => {
      const nextUses = { ...prev.detergentUses };
      nextUses[det.id] = Math.max(0, (nextUses[det.id] ?? det.maxUses) - 1);
      if (soft) nextUses[soft.id] = Math.max(0, (nextUses[soft.id] ?? soft.maxUses) - 1);
      if (boost) nextUses[boost.id] = Math.max(0, (nextUses[boost.id] ?? boost.maxUses) - 1);
      return {
        ...prev,
        washerDetergentAdded: true,
        detergentUses: nextUses,
      };
    });
    playTransientAnim('INTERACTING', 1000);
    return {
      ok: true,
      message: `Added ${det.name}${soft ? ` + ${soft.brand}` : ''}${boost ? ` + ${boost.brand}` : ''} into dispenser drawer & returned bottles to shelf ✨`,
    };
  }, [laundry.selectedBoosterId, laundry.selectedDetergentId, laundry.selectedSoftenerId, playTransientAnim]);

  const setWasherSettings = useCallback(
    (patch: {
      washerProgram?: WashProgramId;
      washerTemp?: WashTempId;
      washerSpin?: WashSpinId;
    }) => {
      setLaundry((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const startOrPauseWasher = useCallback((): { ok: boolean; message: string } => {
    if (laundry.washerRunning) {
      setLaundry((prev) => ({ ...prev, washerRunning: false }));
      return { ok: true, message: 'Paused washing machine cycle.' };
    }
    const inWasher = laundry.garments.filter((g) => g.stage === 'in-washer');
    if (inWasher.length === 0) {
      return { ok: false, message: 'Load sorted clothes into the washing machine drum first!' };
    }
    if (!laundry.washerDetergentAdded && laundry.washerProgress === 0) {
      return { ok: false, message: 'Add detergent from your product shelf before starting the wash!' };
    }
    setLaundry((prev) => ({
      ...prev,
      washerDoorOpen: false,
      washerRunning: true,
      washerProgress: prev.washerProgress >= 100 ? 0 : prev.washerProgress,
    }));
    playTransientAnim('INTERACTING', 900);
    return { ok: true, message: `Started ${laundry.washerProgram.replace('-', ' ')} cycle (${laundry.washerSpin} RPM) 🫧` };
  }, [
    laundry.garments,
    laundry.washerDetergentAdded,
    laundry.washerProgram,
    laundry.washerProgress,
    laundry.washerRunning,
    laundry.washerSpin,
    playTransientAnim,
  ]);

  const unloadWasherToWet = useCallback((): { ok: boolean; message: string } => {
    const inWasher = laundry.garments.filter((g) => g.stage === 'in-washer');
    if (inWasher.length === 0) return { ok: false, message: 'The washing machine drum is empty.' };
    if (laundry.washerRunning || laundry.washerProgress < 100) {
      return { ok: false, message: 'Wait for the wash cycle to reach 100% first!' };
    }
    setLaundry((prev) => ({
      ...prev,
      washerDoorOpen: true,
      washerProgress: 0,
      garments: prev.garments.map((g) =>
        g.stage === 'in-washer' ? { ...g, stage: 'wet-clean' } : g
      ),
    }));
    playTransientAnim('INTERACTING', 1000);
    return {
      ok: true,
      message: `Removed ${inWasher.length} fresh, clean wet item(s) — ready for the Tumble Dryer or Air-Drying Rack!`,
    };
  }, [laundry.garments, laundry.washerProgress, laundry.washerRunning, playTransientAnim]);

  const toggleDryerDoor = useCallback(() => {
    setLaundry((prev) => {
      if (prev.dryerRunning) return prev;
      return { ...prev, dryerDoorOpen: !prev.dryerDoorOpen };
    });
  }, []);

  const transferWetToDryer = useCallback((): { ok: boolean; message: string } => {
    const wet = laundry.garments.filter((g) => g.stage === 'wet-clean');
    if (wet.length === 0) return { ok: false, message: 'No clean wet clothes waiting to dry.' };
    setLaundry((prev) => ({
      ...prev,
      dryerDoorOpen: true,
      dryerProgress: 0,
      garments: prev.garments.map((g) => (g.stage === 'wet-clean' ? { ...g, stage: 'in-dryer' } : g)),
    }));
    playTransientAnim('INTERACTING', 1000);
    return { ok: true, message: `Transferred ${wet.length} clean wet item(s) into the Tumble Dryer 🌀` };
  }, [laundry.garments, playTransientAnim]);

  const hangWetOnDryingRack = useCallback(
    (garmentId?: string): { ok: boolean; message: string } => {
      const targets = laundry.garments.filter(
        (g) => g.stage === 'wet-clean' && (!garmentId || g.id === garmentId)
      );
      if (targets.length === 0) return { ok: false, message: 'No wet clothes available to hang.' };
      setLaundry((prev) => ({
        ...prev,
        garments: prev.garments.map((g) =>
          g.stage === 'wet-clean' && (!garmentId || g.id === garmentId)
            ? { ...g, stage: 'air-drying' }
            : g
        ),
      }));
      playTransientAnim('INTERACTING', 1100);
      return {
        ok: true,
        message: `Hung ${targets.length} delicate item(s) neatly on wooden hangers & drying rack 🌸`,
      };
    },
    [laundry.garments, playTransientAnim]
  );

  const setDryerProgram = useCallback((prog: DryProgramId) => {
    setLaundry((prev) => ({ ...prev, dryerProgram: prog }));
  }, []);

  const startOrPauseDryer = useCallback((): { ok: boolean; message: string } => {
    if (laundry.dryerRunning) {
      setLaundry((prev) => ({ ...prev, dryerRunning: false }));
      return { ok: true, message: 'Paused tumble dryer.' };
    }
    const inDryer = laundry.garments.filter((g) => g.stage === 'in-dryer');
    if (inDryer.length === 0) {
      return { ok: false, message: 'Transfer wet clothes into the Tumble Dryer first!' };
    }
    setLaundry((prev) => ({
      ...prev,
      dryerDoorOpen: false,
      dryerRunning: true,
      dryerProgress: prev.dryerProgress >= 100 ? 0 : prev.dryerProgress,
    }));
    playTransientAnim('INTERACTING', 900);
    return { ok: true, message: `Started tumble dryer (${laundry.dryerProgram.replace('-', ' ')}) 🌀` };
  }, [laundry.dryerProgram, laundry.dryerRunning, laundry.garments, playTransientAnim]);

  const collectDryClothes = useCallback((): { ok: boolean; message: string } => {
    const dryerReady = laundry.dryerProgress >= 100 && !laundry.dryerRunning;
    const airItems = laundry.garments.filter((g) => g.stage === 'air-drying');
    const dryerItems = dryerReady ? laundry.garments.filter((g) => g.stage === 'in-dryer') : [];
    const total = airItems.length + dryerItems.length;
    if (total === 0) {
      return { ok: false, message: 'No finished dry clothes ready to collect yet!' };
    }
    setLaundry((prev) => ({
      ...prev,
      dryerDoorOpen: dryerItems.length > 0 ? true : prev.dryerDoorOpen,
      dryerProgress: dryerItems.length > 0 ? 0 : prev.dryerProgress,
      garments: prev.garments.map((g) => {
        if (g.stage === 'air-drying') return { ...g, stage: 'dry-unfolded' };
        if (dryerReady && g.stage === 'in-dryer') return { ...g, stage: 'dry-unfolded' };
        return g;
      }),
    }));
    playTransientAnim('INTERACTING', 1000);
    return {
      ok: true,
      message: `Collected ${total} warm, dry item(s) onto the Central Folding Island ✨`,
    };
  }, [laundry.dryerProgress, laundry.dryerRunning, laundry.garments, playTransientAnim]);

  const foldGarment = useCallback(
    (garmentId: string): string => {
      const target = laundry.garments.find((g) => g.id === garmentId);
      setLaundry((prev) => ({
        ...prev,
        garments: prev.garments.map((g) =>
          g.id === garmentId && g.stage === 'dry-unfolded' ? { ...g, stage: 'folded' } : g
        ),
      }));
      playTransientAnim('FOLDING_LAUNDRY', 1300);
      return `Folded ${target?.name ?? 'garment'} neatly on the marble island 🧺`;
    },
    [laundry.garments, playTransientAnim]
  );

  const foldAllDryClothes = useCallback((): string => {
    const count = laundry.garments.filter((g) => g.stage === 'dry-unfolded').length;
    if (count === 0) return 'All dry laundry is already neatly folded!';
    setLaundry((prev) => ({
      ...prev,
      garments: prev.garments.map((g) =>
        g.stage === 'dry-unfolded' ? { ...g, stage: 'folded' } : g
      ),
    }));
    playTransientAnim('FOLDING_LAUNDRY', 1500);
    return `Folded ${count} fresh garment(s) into crisp pastel stacks ♡`;
  }, [laundry.garments, playTransientAnim]);

  const setIronHeat = useCallback((heat: IronHeatId) => {
    setLaundry((prev) => ({ ...prev, ironHeat: heat }));
  }, []);

  const ironOrSteamGarment = useCallback(
    (garmentId: string, mode: 'iron' | 'steam'): { ok: boolean; message: string } => {
      const item = laundry.garments.find((g) => g.id === garmentId);
      if (!item) return { ok: false, message: 'Garment not found.' };
      const cat = LAUNDRY_BASKET_CATEGORIES.find((c) => c.id === item.category);
      if (mode === 'iron' && cat?.safeIronHeat === 'low' && laundry.ironHeat === 'high') {
        return {
          ok: false,
          message: `Temperature Safety: High heat is too hot for ${cat.label}! Switch to Low heat or use the Garment Steamer.`,
        };
      }
      setLaundry((prev) => ({
        ...prev,
        garments: prev.garments.map((g) =>
          g.id === garmentId ? { ...g, stage: 'ironed', needsIroning: false } : g
        ),
      }));
      playTransientAnim('IRONING', 1400);
      return {
        ok: true,
        message: `${mode === 'steam' ? 'Steamed' : 'Pressed'} ${item.name} wrinkle-free & hung neatly on the garment rack ✨`,
      };
    },
    [laundry.garments, laundry.ironHeat, playTransientAnim]
  );

  const putFoldedAwayToWardrobe = useCallback((): { count: number; message: string } => {
    const ready = laundry.garments.filter((g) => g.stage === 'folded' || g.stage === 'ironed');
    if (ready.length === 0) {
      return { count: 0, message: 'Fold or iron dry clothes before putting them into your Wardrobe!' };
    }
    setLaundry((prev) => ({
      ...prev,
      garments: prev.garments.filter((g) => g.stage !== 'folded' && g.stage !== 'ironed'),
      completedLoadsCount: prev.completedLoadsCount + 1,
    }));
    playTransientAnim('CELEBRATING', 1300);
    return {
      count: ready.length,
      message: `Stored ${ready.length} fresh, clean outfit item(s) neatly back in Sriya's Walk-In Wardrobe ♡`,
    };
  }, [laundry.garments, playTransientAnim]);

  const performFabricCare = useCallback(
    (activityId: string): string => {
      const act = FABRIC_CARE_ACTIVITIES.find((a) => a.id === activityId);
      if (!act) return 'Care task complete!';
      playTransientAnim(act.anim, 1400);
      setLaundry((prev) => ({
        ...prev,
        completedCareTasksCount: prev.completedCareTasksCount + 1,
      }));
      return `${act.emoji} Completed "${act.label}" with ${act.tool} ✨`;
    },
    [playTransientAnim]
  );

  const toggleLinenCabinet = useCallback(() => {
    setLaundry((prev) => ({ ...prev, linenCabinetOpen: !prev.linenCabinetOpen }));
    playTransientAnim('INTERACTING', 800);
  }, [playTransientAnim]);

  const useOrFoldLinen = useCallback(
    (linenId: string, action: 'take' | 'fold-return'): string => {
      const item = laundry.linens.find((l) => l.id === linenId);
      if (!item) return 'Linen item updated.';
      setLaundry((prev) => ({
        ...prev,
        linens: prev.linens.map((l) =>
          l.id === linenId ? { ...l, folded: action === 'fold-return' } : l
        ),
      }));
      playTransientAnim(action === 'fold-return' ? 'FOLDING_LAUNDRY' : 'INTERACTING', 1100);
      return action === 'fold-return'
        ? `Folded & returned ${item.name} neatly to the Linen Cabinet ♡`
        : `Collected fresh ${item.name} from the Linen Cabinet ✨`;
    },
    [laundry.linens, playTransientAnim]
  );

  return React.createElement(
    LaundryContext.Provider,
    {
      value: {
        laundry,
        activeTab,
        setActiveTab,
        setSimulationMode,
        addWornOutfitToHamper,
        sortGarmentToBasket,
        sortAllDirtyGarments,
        toggleWasherDoor,
        loadBasketIntoWasher,
        selectDetergent,
        selectSoftener,
        selectBooster,
        addDetergentToWasher,
        refillDetergent,
        setWasherSettings,
        startOrPauseWasher,
        unloadWasherToWet,
        toggleDryerDoor,
        transferWetToDryer,
        hangWetOnDryingRack,
        setDryerProgram,
        startOrPauseDryer,
        collectDryClothes,
        foldGarment,
        foldAllDryClothes,
        putFoldedAwayToWardrobe,
        setIronHeat,
        ironOrSteamGarment,
        performFabricCare,
        toggleLinenCabinet,
        useOrFoldLinen,
      },
    },
    children
  );
};

export function useLaundry(): LaundryContextValue {
  const ctx = useContext(LaundryContext);
  if (!ctx) throw new Error('useLaundry must be used inside LaundryProvider');
  return ctx;
}

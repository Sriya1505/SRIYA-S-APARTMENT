import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useKitchen } from '../kitchen/CookingController';
import {
  DINING_STORAGE_KEY,
  PersistedDiningState,
  loadDiningState,
} from './MealServingSystem';
import {
  CAFE_CORNER_ITEMS,
  CentrepieceId,
  CutleryStyleId,
  DINING_ARRANGEMENTS,
  DiningArrangementId,
  GlassStyleId,
  PlateStyleId,
  TableDesignId,
} from './TablewareSystem';

export type DiningModalTab = 'dine' | 'cafe' | 'buffet' | 'style';

interface DiningContextValue {
  dining: PersistedDiningState;
  activeTab: DiningModalTab;
  setActiveTab: (tab: DiningModalTab) => void;
  applyArrangement: (id: DiningArrangementId) => void;
  updateDiningStyle: (
    patch: Partial<{
      tableDesign: TableDesignId;
      chairColorId: string;
      tableclothId: string;
      runnerId: string;
      plateStyle: PlateStyleId;
      glassStyle: GlassStyleId;
      cutleryStyle: CutleryStyleId;
      centrepiece: CentrepieceId;
      candlesLit: boolean;
      sconcesOn: boolean;
      curtainsOpen: boolean;
    }>
  ) => void;
  toggleBuffetOpen: () => void;
  toggleTablewareSlot: (slot: keyof PersistedDiningState['placedTableware']) => void;
  setFullTableware: () => void;
  clearTableware: () => void;
  pullOutChair: (chairIdx: number | null) => void;
  prepareCafeItem: (itemId: string) => { ok: boolean; message: string };
  sipCafeDrink: () => string;
  eatDishAtDiningTable: (dishId: string) => { ok: boolean; message: string };
  useNapkin: () => void;
  cleanDiningTable: () => void;
  waterDiningWindowPlants: () => void;
}

const DiningContext = createContext<DiningContextValue | null>(null);

export const DiningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();
  const {
    inventory,
    eatServedDish,
    brewKitchenCoffee,
    removeInventoryQuantity,
  } = useKitchen();

  const [dining, setDining] = useState<PersistedDiningState>(() => loadDiningState());
  const [activeTab, setActiveTab] = useState<DiningModalTab>('dine');

  useEffect(() => {
    try {
      window.localStorage.setItem(DINING_STORAGE_KEY, JSON.stringify(dining));
    } catch {
      // ignore storage quota errors
    }
  }, [dining]);

  const applyArrangement = useCallback(
    (id: DiningArrangementId) => {
      const preset = DINING_ARRANGEMENTS.find((a) => a.id === id);
      if (!preset) return;
      setDining((prev) => ({
        ...prev,
        arrangementId: preset.id,
        tableDesign: preset.tableDesign,
        chairColorId: preset.chairColorId,
        tableclothId: preset.tableclothId,
        runnerId: preset.runnerId,
        plateStyle: preset.plateStyle,
        glassStyle: preset.glassStyle,
        cutleryStyle: preset.cutleryStyle,
        centrepiece: preset.centrepiece,
        candlesLit: preset.candlesLit,
      }));
      playTransientAnim('INTERACTING', 900);
    },
    [playTransientAnim]
  );

  const updateDiningStyle = useCallback(
    (
      patch: Partial<{
        tableDesign: TableDesignId;
        chairColorId: string;
        tableclothId: string;
        runnerId: string;
        plateStyle: PlateStyleId;
        glassStyle: GlassStyleId;
        cutleryStyle: CutleryStyleId;
        centrepiece: CentrepieceId;
        candlesLit: boolean;
        sconcesOn: boolean;
        curtainsOpen: boolean;
      }>
    ) => {
      setDining((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const toggleBuffetOpen = useCallback(() => {
    setDining((prev) => ({ ...prev, buffetOpen: !prev.buffetOpen }));
    playTransientAnim('INTERACTING', 800);
  }, [playTransientAnim]);

  const toggleTablewareSlot = useCallback(
    (slot: keyof PersistedDiningState['placedTableware']) => {
      setDining((prev) => ({
        ...prev,
        placedTableware: {
          ...prev.placedTableware,
          [slot]: !prev.placedTableware[slot],
        },
      }));
      playTransientAnim('SERVING', 1100);
    },
    [playTransientAnim]
  );

  const setFullTableware = useCallback(() => {
    setDining((prev) => ({
      ...prev,
      placedTableware: {
        plates: true,
        bowls: true,
        cutlery: true,
        glasses: true,
        napkins: true,
        tray: true,
      },
    }));
    playTransientAnim('SERVING', 1300);
  }, [playTransientAnim]);

  const clearTableware = useCallback(() => {
    setDining((prev) => ({
      ...prev,
      placedTableware: {
        plates: false,
        bowls: false,
        cutlery: false,
        glasses: false,
        napkins: false,
        tray: false,
      },
      activeCafeDrink: null,
    }));
    playTransientAnim('SERVING', 1200);
  }, [playTransientAnim]);

  const pullOutChair = useCallback((chairIdx: number | null) => {
    setDining((prev) => ({ ...prev, pulledChairIndex: chairIdx }));
  }, []);

  const prepareCafeItem = useCallback(
    (itemId: string): { ok: boolean; message: string } => {
      const item = CAFE_CORNER_ITEMS.find((c) => c.id === itemId);
      if (!item) return { ok: false, message: 'Café item not found.' };

      // Connect cleanly with real Kitchen inventory (uses 1 unit if stocked; free & never blocks!)
      const usedFromKitchen: string[] = [];
      for (const ingId of item.kitchenIngredientHints) {
        if ((inventory[ingId]?.quantity ?? 0) > 0) {
          removeInventoryQuantity(ingId, 1);
          usedFromKitchen.push(ingId);
        }
      }

      if (item.category === 'coffee') {
        brewKitchenCoffee();
      } else {
        playTransientAnim('SERVING', 1400);
      }

      setDining((prev) => ({
        ...prev,
        activeCafeDrink: {
          id: item.id,
          name: item.name,
          emoji: item.emoji,
          color: item.color,
          sipsLeft: 3,
        },
        placedTableware: {
          ...prev.placedTableware,
          glasses: true,
        },
      }));

      const kitchenNote =
        usedFromKitchen.length > 0
          ? ` (used fresh ${usedFromKitchen.join(' & ')} from Kitchen)`
          : ' (prepared fresh at Café Corner)';
      return {
        ok: true,
        message: `Prepared ${item.name}${kitchenNote} — placed on your dining table!`,
      };
    },
    [brewKitchenCoffee, inventory, playTransientAnim, removeInventoryQuantity]
  );

  const sipCafeDrink = useCallback((): string => {
    if (!dining.activeCafeDrink) {
      return 'Prepare coffee, tea, or fresh juice at the Café Corner first!';
    }
    const drink = dining.activeCafeDrink;
    playTransientAnim(drink.id === 'cafe-pastry' ? 'EATING' : 'DRINKING', 1600);
    const nextSips = drink.sipsLeft - 1;
    setDining((prev) => ({
      ...prev,
      activeCafeDrink: nextSips > 0 ? { ...drink, sipsLeft: nextSips } : null,
      tableNeedsCleaning: nextSips <= 0 ? true : prev.tableNeedsCleaning,
    }));
    return nextSips > 0
      ? `Enjoyed ${drink.name} (${nextSips} left) ${drink.emoji}`
      : `Finished ${drink.name}! Remember to wipe the table clean ✨`;
  }, [dining.activeCafeDrink, playTransientAnim]);

  const eatDishAtDiningTable = useCallback(
    (dishId: string): { ok: boolean; message: string } => {
      const res = eatServedDish(dishId);
      if (res.ok) {
        setDining((prev) => ({
          ...prev,
          tableNeedsCleaning: true,
        }));
      }
      return res;
    },
    [eatServedDish]
  );

  const useNapkin = useCallback(() => {
    playTransientAnim('INTERACTING', 900);
  }, [playTransientAnim]);

  const cleanDiningTable = useCallback(() => {
    playTransientAnim('CLEANING', 1500);
    setDining((prev) => ({
      ...prev,
      tableNeedsCleaning: false,
    }));
  }, [playTransientAnim]);

  const waterDiningWindowPlants = useCallback(() => {
    playTransientAnim('WATERING', 1300);
    setDining((prev) => ({
      ...prev,
      windowPlantsWatered: prev.windowPlantsWatered + 1,
    }));
  }, [playTransientAnim]);

  return React.createElement(
    DiningContext.Provider,
    {
      value: {
        dining,
        activeTab,
        setActiveTab,
        applyArrangement,
        updateDiningStyle,
        toggleBuffetOpen,
        toggleTablewareSlot,
        setFullTableware,
        clearTableware,
        pullOutChair,
        prepareCafeItem,
        sipCafeDrink,
        eatDishAtDiningTable,
        useNapkin,
        cleanDiningTable,
        waterDiningWindowPlants,
      },
    },
    children
  );
};

export function useDining(): DiningContextValue {
  const ctx = useContext(DiningContext);
  if (!ctx) throw new Error('useDining must be used inside DiningProvider');
  return ctx;
}

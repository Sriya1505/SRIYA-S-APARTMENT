import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useWorld } from '../world/WorldContext';

export const ROOFTOP_STORAGE_KEY = 'sriyas-world-rooftop-v1';

export type RooftopModalTab = 'pool' | 'jacuzzi' | 'bar' | 'cinema-yoga' | 'ambience';
export type PoolActivityMode = 'out' | 'swimming' | 'floating' | 'pool-edge';

export interface RooftopBarItem {
  id: string;
  name: string;
  emoji: string;
  color: string;
  kind: 'drink' | 'food';
  description: string;
}

export const ROOFTOP_BAR_MENU: RooftopBarItem[] = [
  { id: 'berry-smoothie', name: 'Pink Berry Smoothie', emoji: '🍓', color: '#FF9FCB', kind: 'drink', description: 'Chilled strawberry & yogurt resort smoothie.' },
  { id: 'iced-matcha', name: 'Cloud Iced Matcha', emoji: '🍵', color: '#7CE0B8', kind: 'drink', description: 'Ceremonial Kyoto matcha over pastel cream milk.' },
  { id: 'iced-latte', name: 'Vanilla Sunset Latte', emoji: '🧋', color: '#E8C39E', kind: 'drink', description: 'Silky iced vanilla espresso from the rooftop bar.' },
  { id: 'mango-mocktail', name: 'Sunset Mango Mocktail', emoji: '🍹', color: '#FDBA74', kind: 'drink', description: 'Sparkling tropical mango fizz with mint garnish.' },
  { id: 'coconut-water', name: 'Fresh Resort Coconut', emoji: '🥥', color: '#D9EEFF', kind: 'drink', description: 'Chilled young coconut with pastel striped straw.' },
  { id: 'fruit-bowl', name: 'Tropical Fruit Bowl', emoji: '🍉', color: '#FB7185', kind: 'food', description: 'Fresh mango, berries, kiwi & watermelon.' },
  { id: 'pastel-gelato', name: 'Sakura Vanilla Gelato', emoji: '🍨', color: '#FFE6F2', kind: 'food', description: 'Two creamy scoops of sakura & sky-vanilla gelato.' },
];

export interface PersistedRooftopState {
  poolActivity: PoolActivityMode;
  wearingSwimwear: boolean;
  poolLedColor: string;
  jacuzziOn: boolean;
  jacuzziJetsOn: boolean;
  jacuzziTempC: number;
  inJacuzzi: boolean;
  outdoorShowerOn: boolean;
  fairyLightsOn: boolean;
  firePitOn: boolean;
  cabanaTint: '#FFFDF9' | '#FFE6F2' | '#E6F4FF' | '#EFE6FF';
  carriedBarItemId: string | null;
  rooftopPlantsWatered: number;
}

const DEFAULT_ROOFTOP_STATE: PersistedRooftopState = {
  poolActivity: 'out',
  wearingSwimwear: false,
  poolLedColor: '#75BDF5',
  jacuzziOn: true,
  jacuzziJetsOn: true,
  jacuzziTempC: 39,
  inJacuzzi: false,
  outdoorShowerOn: false,
  fairyLightsOn: true,
  firePitOn: true,
  cabanaTint: '#FFFDF9',
  carriedBarItemId: null,
  rooftopPlantsWatered: 0,
};

function loadRooftopState(): PersistedRooftopState {
  try {
    const raw = window.localStorage.getItem(ROOFTOP_STORAGE_KEY);
    if (!raw) return DEFAULT_ROOFTOP_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedRooftopState>;
    return {
      ...DEFAULT_ROOFTOP_STATE,
      ...parsed,
      poolActivity: 'out',
      inJacuzzi: false,
    };
  } catch {
    return DEFAULT_ROOFTOP_STATE;
  }
}

interface RooftopContextValue {
  rooftop: PersistedRooftopState;
  activeTab: RooftopModalTab;
  setActiveTab: (tab: RooftopModalTab) => void;
  setPoolActivity: (mode: PoolActivityMode) => string;
  toggleSwimwear: () => void;
  setPoolLedColor: (hex: string) => void;
  toggleJacuzzi: () => void;
  toggleJacuzziJets: () => void;
  setJacuzziTemp: (temp: number) => void;
  enterOrExitJacuzzi: () => string;
  toggleOutdoorShower: () => void;
  toggleFairyLights: () => void;
  toggleFirePit: () => void;
  setCabanaTint: (tint: PersistedRooftopState['cabanaTint']) => void;
  orderBarItem: (itemId: string) => string;
  waterTropicalPlants: () => string;
}

const RooftopContext = createContext<RooftopContextValue | null>(null);

export const RooftopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();
  const { setIsSwimming, waterRooftopFlowers } = useWorld();

  const [rooftop, setRooftop] = useState<PersistedRooftopState>(loadRooftopState);
  const [activeTab, setActiveTab] = useState<RooftopModalTab>('pool');

  useEffect(() => {
    try {
      window.localStorage.setItem(ROOFTOP_STORAGE_KEY, JSON.stringify(rooftop));
    } catch {
      // ignore
    }
  }, [rooftop]);

  const setPoolActivity = useCallback(
    (mode: PoolActivityMode) => {
      const inWater = mode === 'swimming' || mode === 'floating';
      setIsSwimming(inWater);
      playTransientAnim(mode === 'swimming' ? 'CELEBRATING' : mode === 'floating' ? 'RESTING' : 'INTERACTING', 1200);
      setRooftop((prev) => ({
        ...prev,
        poolActivity: mode,
        wearingSwimwear: inWater ? true : prev.wearingSwimwear,
        inJacuzzi: false,
      }));
      if (mode === 'swimming') return 'Walked down the marble pool steps & swimming freely in the infinity pool! 🏊‍♀️';
      if (mode === 'floating') return 'Floating peacefully on the pink flamingo float under the sky! 🦩';
      if (mode === 'pool-edge') return 'Sitting at the marble pool edge dipping feet into cool blue water! ✨';
      return 'Climbed safely up the gold handrail steps back onto the resort deck! 🧖‍♀️';
    },
    [playTransientAnim, setIsSwimming]
  );

  const toggleSwimwear = useCallback(() => {
    playTransientAnim('CELEBRATING', 800);
    setRooftop((prev) => ({ ...prev, wearingSwimwear: !prev.wearingSwimwear }));
  }, [playTransientAnim]);

  const setPoolLedColor = useCallback((poolLedColor: string) => {
    setRooftop((prev) => ({ ...prev, poolLedColor }));
  }, []);

  const toggleJacuzzi = useCallback(() => {
    setRooftop((prev) => ({ ...prev, jacuzziOn: !prev.jacuzziOn, inJacuzzi: !prev.jacuzziOn ? prev.inJacuzzi : false }));
  }, []);

  const toggleJacuzziJets = useCallback(() => {
    setRooftop((prev) => ({ ...prev, jacuzziJetsOn: !prev.jacuzziJetsOn }));
  }, []);

  const setJacuzziTemp = useCallback((temp: number) => {
    setRooftop((prev) => ({ ...prev, jacuzziTempC: Math.max(36, Math.min(41, Math.round(temp))) }));
  }, []);

  const enterOrExitJacuzzi = useCallback(() => {
    const entering = !rooftop.inJacuzzi;
    setIsSwimming(false);
    playTransientAnim(entering ? 'RESTING' : 'INTERACTING', 1300);
    setRooftop((prev) => ({
      ...prev,
      jacuzziOn: true,
      inJacuzzi: entering,
      poolActivity: 'out',
    }));
    return entering
      ? `Stepped into the warm ${rooftop.jacuzziTempC}°C marble jacuzzi with soothing bubbling jets! 🫧`
      : 'Stepped safely out of the outdoor jacuzzi onto the deck! ✨';
  }, [rooftop.inJacuzzi, rooftop.jacuzziTempC, playTransientAnim, setIsSwimming]);

  const toggleOutdoorShower = useCallback(() => {
    playTransientAnim('WASHING', 900);
    setRooftop((prev) => ({ ...prev, outdoorShowerOn: !prev.outdoorShowerOn }));
  }, [playTransientAnim]);

  const toggleFairyLights = useCallback(() => {
    setRooftop((prev) => ({ ...prev, fairyLightsOn: !prev.fairyLightsOn }));
  }, []);

  const toggleFirePit = useCallback(() => {
    setRooftop((prev) => ({ ...prev, firePitOn: !prev.firePitOn }));
  }, []);

  const setCabanaTint = useCallback((cabanaTint: PersistedRooftopState['cabanaTint']) => {
    setRooftop((prev) => ({ ...prev, cabanaTint }));
  }, []);

  const orderBarItem = useCallback(
    (itemId: string) => {
      const def = ROOFTOP_BAR_MENU.find((i) => i.id === itemId);
      playTransientAnim(def?.kind === 'food' ? 'EATING' : 'DRINKING', 1400);
      setRooftop((prev) => ({ ...prev, carriedBarItemId: itemId }));
      return `Enjoying a free ${def?.emoji ?? '🍹'} ${def?.name ?? 'treat'} poolside!`;
    },
    [playTransientAnim]
  );

  const waterTropicalPlants = useCallback(() => {
    waterRooftopFlowers();
    playTransientAnim('WATERING', 1100);
    setRooftop((prev) => ({ ...prev, rooftopPlantsWatered: prev.rooftopPlantsWatered + 1 }));
    return 'Watered the rooftop palm trees, cherry blossoms & orchids! 🌸🌴';
  }, [waterRooftopFlowers, playTransientAnim]);

  return React.createElement(
    RooftopContext.Provider,
    {
      value: {
        rooftop,
        activeTab,
        setActiveTab,
        setPoolActivity,
        toggleSwimwear,
        setPoolLedColor,
        toggleJacuzzi,
        toggleJacuzziJets,
        setJacuzziTemp,
        enterOrExitJacuzzi,
        toggleOutdoorShower,
        toggleFairyLights,
        toggleFirePit,
        setCabanaTint,
        orderBarItem,
        waterTropicalPlants,
      },
    },
    children
  );
};

export function useRooftop(): RooftopContextValue {
  const ctx = useContext(RooftopContext);
  if (!ctx) throw new Error('useRooftop must be used within RooftopProvider');
  return ctx;
}

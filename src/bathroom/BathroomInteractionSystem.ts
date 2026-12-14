import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useBeautyStudio } from '../beauty/BeautyStudioContext';
import { useCharacterState } from '../character/CharacterStateManager';
import { useLaundry } from '../laundry/LaundryWorkflow';
import {
  BathExperienceId,
  BathroomRoutineId,
  BathtubStyleId,
  SPA_PRODUCTS,
  SpaLightingPresetId,
} from './BubbleBathSystem';

export const BATHROOM_STORAGE_KEY = 'sriyas-world-bathroom-v1';

export type BathroomModalTab =
  | 'bathtub'
  | 'shower'
  | 'vanity'
  | 'skincare'
  | 'linens'
  | 'routines';

export interface PersistedBathroomState {
  // Interactive Freestanding Bathtub state machine
  tubTapOn: boolean;
  tubFillLevel: number; // 0..100
  tubTempC: number; // 34..42
  tubExperience: BathExperienceId;
  tubSaltsAdded: boolean;
  tubBombAdded: boolean;
  inBathtub: boolean;
  tubStyle: BathtubStyleId;
  // Interactive Rainfall Shower
  showerOn: boolean;
  showerTempC: number; // 32..42
  showerHairWashed: boolean;
  showerConditioned: boolean;
  showerBodyWashed: boolean;
  // Vanity & Personal Hygiene
  teethBrushed: boolean;
  faceWashed: boolean;
  wearingBathrobe: boolean;
  towelWarmerOn: boolean;
  cleanTowelsCount: number;
  usedTowelsCount: number;
  // Spa Lighting & Used Products
  lightingPreset: SpaLightingPresetId;
  usedProductsSession: string[];
  activeRoutine: BathroomRoutineId | null;
}

const DEFAULT_BATHROOM_STATE: PersistedBathroomState = {
  tubTapOn: false,
  tubFillLevel: 0,
  tubTempC: 39,
  tubExperience: 'rose-petal',
  tubSaltsAdded: false,
  tubBombAdded: false,
  inBathtub: false,
  tubStyle: 'cream-marble',
  showerOn: false,
  showerTempC: 38,
  showerHairWashed: false,
  showerConditioned: false,
  showerBodyWashed: false,
  teethBrushed: false,
  faceWashed: false,
  wearingBathrobe: false,
  towelWarmerOn: true,
  cleanTowelsCount: 8,
  usedTowelsCount: 0,
  lightingPreset: 'relaxing-spa',
  usedProductsSession: [],
  activeRoutine: null,
};

function loadBathroomState(): PersistedBathroomState {
  try {
    const raw = window.localStorage.getItem(BATHROOM_STORAGE_KEY);
    if (!raw) return DEFAULT_BATHROOM_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedBathroomState>;
    return {
      ...DEFAULT_BATHROOM_STATE,
      ...parsed,
      inBathtub: false,
      tubTapOn: false,
      usedProductsSession: Array.isArray(parsed.usedProductsSession)
        ? parsed.usedProductsSession
        : [],
    };
  } catch {
    return DEFAULT_BATHROOM_STATE;
  }
}

interface BathroomContextValue {
  bath: PersistedBathroomState;
  activeTab: BathroomModalTab;
  setActiveTab: (tab: BathroomModalTab) => void;
  // Bathtub actions
  toggleTubTap: () => void;
  fillTubInstantly: () => void;
  drainTub: () => void;
  setTubTemp: (temp: number) => void;
  setTubExperience: (exp: BathExperienceId) => void;
  addTubSaltsOrBomb: (kind: 'salts' | 'bomb') => void;
  enterOrExitTub: () => { ok: boolean; message: string };
  // Shower actions
  toggleShower: () => void;
  setShowerTemp: (temp: number) => void;
  performShowerStep: (step: 'shampoo' | 'conditioner' | 'bodywash' | 'rinse') => string;
  // Vanity & Skincare
  performVanityAction: (action: 'brush-teeth' | 'wash-face' | 'brush-hair' | 'clean-sink') => string;
  useSpaProduct: (productId: string) => string;
  // Towels, Bathrobe & Laundry sync
  toggleBathrobe: () => void;
  toggleTowelWarmer: () => void;
  dryWithFreshTowel: () => string;
  sendUsedTowelsToLaundry: () => string;
  // Customization & Routines
  setLightingPreset: (preset: SpaLightingPresetId) => void;
  setTubStyle: (style: BathtubStyleId) => void;
  startRoutine: (routine: BathroomRoutineId) => void;
}

const BathroomContext = createContext<BathroomContextValue | null>(null);

export const BathroomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim } = useCharacterState();
  const { markHairWashedInBathroom } = useBeautyStudio();
  const { addWornOutfitToHamper } = useLaundry();

  const [bath, setBath] = useState<PersistedBathroomState>(loadBathroomState);
  const [activeTab, setActiveTab] = useState<BathroomModalTab>('bathtub');

  useEffect(() => {
    try {
      window.localStorage.setItem(BATHROOM_STORAGE_KEY, JSON.stringify(bath));
    } catch {
      // ignore storage errors
    }
  }, [bath]);

  // Real animated bathtub fill progression when tap is ON
  useEffect(() => {
    if (!bath.tubTapOn) return;
    const id = window.setInterval(() => {
      setBath((prev) => {
        if (!prev.tubTapOn) return prev;
        const next = Math.min(100, prev.tubFillLevel + 16);
        return { ...prev, tubFillLevel: next, tubTapOn: next < 100 };
      });
    }, 600);
    return () => window.clearInterval(id);
  }, [bath.tubTapOn]);

  const toggleTubTap = useCallback(() => {
    playTransientAnim('INTERACTING', 700);
    setBath((prev) => ({
      ...prev,
      tubTapOn: prev.tubFillLevel >= 100 ? false : !prev.tubTapOn,
    }));
  }, [playTransientAnim]);

  const fillTubInstantly = useCallback(() => {
    playTransientAnim('INTERACTING', 800);
    setBath((prev) => ({ ...prev, tubTapOn: false, tubFillLevel: 100 }));
  }, [playTransientAnim]);

  const drainTub = useCallback(() => {
    playTransientAnim('CLEANING', 900);
    setBath((prev) => ({
      ...prev,
      tubTapOn: false,
      tubFillLevel: 0,
      tubSaltsAdded: false,
      tubBombAdded: false,
      inBathtub: false,
    }));
  }, [playTransientAnim]);

  const setTubTemp = useCallback((temp: number) => {
    setBath((prev) => ({ ...prev, tubTempC: Math.max(34, Math.min(42, Math.round(temp))) }));
  }, []);

  const setTubExperience = useCallback((tubExperience: BathExperienceId) => {
    setBath((prev) => ({ ...prev, tubExperience }));
  }, []);

  const addTubSaltsOrBomb = useCallback(
    (kind: 'salts' | 'bomb') => {
      playTransientAnim('INTERACTING', 800);
      setBath((prev) => ({
        ...prev,
        tubSaltsAdded: kind === 'salts' ? true : prev.tubSaltsAdded,
        tubBombAdded: kind === 'bomb' ? true : prev.tubBombAdded,
      }));
    },
    [playTransientAnim]
  );

  const enterOrExitTub = useCallback(() => {
    if (!bath.inBathtub && bath.tubFillLevel < 50) {
      return { ok: false, message: 'Turn on the tap & fill the marble bathtub to at least 50% first! 🛁' };
    }
    const entering = !bath.inBathtub;
    playTransientAnim(entering ? 'RESTING' : 'INTERACTING', 1500);
    setBath((prev) => ({ ...prev, inBathtub: entering, tubTapOn: false }));
    return {
      ok: true,
      message: entering
        ? 'Stepped into the warm spa bathtub — relaxing with bubbles & steam 🫧'
        : 'Stepped out of the bathtub cleanly! Grab a warm towel from the warmer 🧖‍♀️',
    };
  }, [bath.inBathtub, bath.tubFillLevel, playTransientAnim]);

  const toggleShower = useCallback(() => {
    playTransientAnim('WASHING', 900);
    setBath((prev) => ({ ...prev, showerOn: !prev.showerOn }));
  }, [playTransientAnim]);

  const setShowerTemp = useCallback((temp: number) => {
    setBath((prev) => ({ ...prev, showerTempC: Math.max(32, Math.min(42, Math.round(temp))) }));
  }, []);

  const performShowerStep = useCallback(
    (step: 'shampoo' | 'conditioner' | 'bodywash' | 'rinse') => {
      playTransientAnim('WASHING', 1300);
      if (step === 'shampoo') {
        markHairWashedInBathroom();
        setBath((prev) => ({ ...prev, showerOn: true, showerHairWashed: true }));
        return 'Washed hair with Botanical Gloss Shampoo! Synced with Beauty Studio Dyson station 🫧';
      }
      if (step === 'conditioner') {
        markHairWashedInBathroom();
        setBath((prev) => ({ ...prev, showerOn: true, showerConditioned: true }));
        return 'Applied Silk Repair Conditioner — hair is silky smooth for Dyson Airwrap styling! 🎀';
      }
      if (step === 'bodywash') {
        setBath((prev) => ({ ...prev, showerOn: true, showerBodyWashed: true }));
        return 'Lathered up with creamy Dove Deep Moisture Body Wash! 🕊️';
      }
      setBath((prev) => ({ ...prev, showerOn: false }));
      return 'Rinsed clean under the warm rainfall showerhead & turned water OFF! ✨';
    },
    [playTransientAnim, markHairWashedInBathroom]
  );

  const performVanityAction = useCallback(
    (action: 'brush-teeth' | 'wash-face' | 'brush-hair' | 'clean-sink') => {
      if (action === 'brush-hair') {
        playTransientAnim('BRUSHING_HAIR', 1400);
        return 'Brushed hair smoothly in front of the LED Hollywood Mirror! ✨';
      }
      if (action === 'wash-face') {
        playTransientAnim('APPLYING_SKINCARE', 1300);
        setBath((prev) => ({ ...prev, faceWashed: true }));
        return 'Washed face with lukewarm water & gentle cleanser! 🫧';
      }
      if (action === 'brush-teeth') {
        playTransientAnim('WASHING', 1300);
        setBath((prev) => ({ ...prev, teethBrushed: true }));
        return 'Brushed teeth minty fresh at the double marble vanity! 🪥';
      }
      playTransientAnim('CLEANING', 1100);
      return 'Polished the marble countertop & gold faucets until sparkling clean! ✨';
    },
    [playTransientAnim]
  );

  const useSpaProduct = useCallback(
    (productId: string) => {
      const prod = SPA_PRODUCTS.find((p) => p.id === productId);
      if (!prod) return 'Used spa product ✨';
      if (prod.group === 'haircare') {
        markHairWashedInBathroom();
        playTransientAnim('BRUSHING_HAIR', 1200);
      } else {
        playTransientAnim('APPLYING_SKINCARE', 1200);
      }
      setBath((prev) => ({
        ...prev,
        usedProductsSession: prev.usedProductsSession.includes(productId)
          ? prev.usedProductsSession
          : [...prev.usedProductsSession, productId],
      }));
      return `${prod.brand} ${prod.name}: ${prod.effectText}`;
    },
    [playTransientAnim, markHairWashedInBathroom]
  );

  const toggleBathrobe = useCallback(() => {
    playTransientAnim('CELEBRATING', 900);
    setBath((prev) => ({ ...prev, wearingBathrobe: !prev.wearingBathrobe }));
  }, [playTransientAnim]);

  const toggleTowelWarmer = useCallback(() => {
    setBath((prev) => ({ ...prev, towelWarmerOn: !prev.towelWarmerOn }));
  }, []);

  const dryWithFreshTowel = useCallback(() => {
    playTransientAnim('INTERACTING', 1000);
    setBath((prev) => ({
      ...prev,
      inBathtub: false,
      showerOn: false,
      cleanTowelsCount: Math.max(1, prev.cleanTowelsCount - 1),
      usedTowelsCount: prev.usedTowelsCount + 1,
    }));
    return 'Dried off with a fluffy heated pastel towel! 🧖‍♀️';
  }, [playTransientAnim]);

  const sendUsedTowelsToLaundry = useCallback(() => {
    const count = bath.usedTowelsCount;
    if (count <= 0) return 'No used towels to send — all bath linens are fresh & fluffy! ✨';
    // Directly integrates with Sriya's Luxury Laundry Boutique!
    addWornOutfitToHamper(
      `Used Spa Bath Towels (${count})`,
      'towels',
      '#FF9FCB'
    );
    playTransientAnim('INTERACTING', 900);
    setBath((prev) => ({
      ...prev,
      usedTowelsCount: 0,
      cleanTowelsCount: 8,
    }));
    return `Sent ${count} used towel(s) straight to Sriya’s Luxury Laundry Boutique hamper & restocked fresh heated towels! 🧺`;
  }, [bath.usedTowelsCount, addWornOutfitToHamper, playTransientAnim]);

  const setLightingPreset = useCallback((lightingPreset: SpaLightingPresetId) => {
    setBath((prev) => ({ ...prev, lightingPreset }));
  }, []);

  const setTubStyle = useCallback((tubStyle: BathtubStyleId) => {
    setBath((prev) => ({ ...prev, tubStyle }));
  }, []);

  const startRoutine = useCallback((routine: BathroomRoutineId) => {
    setBath((prev) => ({
      ...prev,
      activeRoutine: routine,
      lightingPreset:
        routine === 'luxury-spa'
          ? 'candlelight'
          : routine === 'relaxing-evening'
          ? 'lavender-evening'
          : 'morning-fresh',
    }));
  }, []);

  return React.createElement(
    BathroomContext.Provider,
    {
      value: {
        bath,
        activeTab,
        setActiveTab,
        toggleTubTap,
        fillTubInstantly,
        drainTub,
        setTubTemp,
        setTubExperience,
        addTubSaltsOrBomb,
        enterOrExitTub,
        toggleShower,
        setShowerTemp,
        performShowerStep,
        performVanityAction,
        useSpaProduct,
        toggleBathrobe,
        toggleTowelWarmer,
        dryWithFreshTowel,
        sendUsedTowelsToLaundry,
        setLightingPreset,
        setTubStyle,
        startRoutine,
      },
    },
    children
  );
};

export function useBathroom(): BathroomContextValue {
  const ctx = useContext(BathroomContext);
  if (!ctx) throw new Error('useBathroom must be used within BathroomProvider');
  return ctx;
}
